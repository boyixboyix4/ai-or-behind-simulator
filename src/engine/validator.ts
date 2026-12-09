import type {
  ExamDeck,
  ExamQuestion,
  ExamTrack,
  Explanation,
  QuestionType,
  ValidationIssue,
  ValidationResult,
} from '../types/exam';
import { normalizeExamDeckInput } from './normalizer';

export const MAX_QUESTIONS_PER_DECK = 100;

const VALID_TRACKS: readonly ExamTrack[] = ['GEN_AI', 'ITS_AI', 'CUSTOM'];
const VALID_LANGUAGES = ['vi', 'en', 'bilingual'] as const;
const VALID_QUESTION_TYPES: readonly QuestionType[] = [
  'single_choice',
  'multiple_choice',
  'matrix_tf',
  'sequencing',
  'matching',
  'hotspot_table',
  'dropdown_fill',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return base || 'deck';
}

function validateNamedItems(
  items: unknown,
  fieldPath: string,
  label: string,
  qIndex: number,
  qId: string,
  errors: ValidationIssue[],
  emptyMessage: string,
): Set<string> | null {
  if (!Array.isArray(items) || items.length === 0) {
    errors.push({
      path: fieldPath,
      questionIndex: qIndex,
      questionId: qId,
      message: `${label}: ${emptyMessage}`,
    });
    return null;
  }

  const ids = new Set<string>();
  for (let idx = 0; idx < items.length; idx += 1) {
    const item = items[idx];
    if (!isRecord(item)) {
      errors.push({
        path: `${fieldPath}[${idx}]`,
        questionIndex: qIndex,
        questionId: qId,
        message: `${label}: Phần tử thứ ${idx + 1} trong ${fieldPath} không phải đối tượng hợp lệ.`,
      });
      continue;
    }
    if (!isNonEmptyString(item.id)) {
      errors.push({
        path: `${fieldPath}[${idx}].id`,
        questionIndex: qIndex,
        questionId: qId,
        message: `${label}: Phần tử thứ ${idx + 1} thiếu id.`,
      });
    } else if (ids.has(item.id)) {
      errors.push({
        path: `${fieldPath}[${idx}].id`,
        questionIndex: qIndex,
        questionId: qId,
        message: `${label}: Trùng id "${item.id}" trong ${fieldPath}.`,
      });
    } else {
      ids.add(item.id);
    }

    if (!isNonEmptyString(item.text)) {
      errors.push({
        path: `${fieldPath}[${idx}].text`,
        questionIndex: qIndex,
        questionId: qId,
        message: `${label}: Phần tử thứ ${idx + 1} thiếu nội dung text.`,
      });
    }
  }

  return ids;
}

function validateQuestion(
  rawQ: unknown,
  index: number,
  seenQuestionIds: Set<string>,
  errors: ValidationIssue[],
  warnings: string[],
): ExamQuestion | null {
  const num = index + 1;
  if (!isRecord(rawQ)) {
    errors.push({
      path: `questions[${index}]`,
      questionIndex: index,
      message: `Câu #${num}: Mỗi câu hỏi phải là một đối tượng JSON hợp lệ.`,
    });
    return null;
  }

  let qId: string;
  if (isNonEmptyString(rawQ.id)) {
    qId = rawQ.id.trim();
  } else {
    qId = `q-${num}`;
    warnings.push(`Câu #${num}: Thiếu id, tự động gán "${qId}".`);
  }

  const label = `Câu #${num} (${qId})`;
  const qPath = `questions[${index}]`;

  if (seenQuestionIds.has(qId)) {
    errors.push({
      path: `${qPath}.id`,
      questionIndex: index,
      questionId: qId,
      message: `${label}: Trùng id câu hỏi "${qId}".`,
    });
  } else {
    seenQuestionIds.add(qId);
  }

  if (!isNonEmptyString(rawQ.type) || !VALID_QUESTION_TYPES.includes(rawQ.type as QuestionType)) {
    errors.push({
      path: `${qPath}.type`,
      questionIndex: index,
      questionId: qId,
      message: `${label}: Loại câu hỏi "${String(rawQ.type ?? '')}" không hợp lệ.`,
    });
    return null;
  }

  const qType = rawQ.type as QuestionType;

  if (!isNonEmptyString(rawQ.prompt)) {
    errors.push({
      path: `${qPath}.prompt`,
      questionIndex: index,
      questionId: qId,
      message: `${label}: Thiếu nội dung câu hỏi (prompt).`,
    });
  }

  let objectiveId = isNonEmptyString(rawQ.objectiveId) ? rawQ.objectiveId.trim() : '';
  let domainId = isNonEmptyString(rawQ.domainId) ? rawQ.domainId.trim() : '';
  if (!objectiveId) {
    objectiveId = 'general';
    warnings.push(`${label}: Thiếu objectiveId, tự động đặt thành "general".`);
  }
  if (!domainId) {
    domainId = objectiveId.includes('.') ? objectiveId.split('.')[0] : 'general';
    warnings.push(`${label}: Thiếu domainId, tự động đặt thành "${domainId}".`);
  }

  let normalizedExplanation: Explanation;
  if (isRecord(rawQ.explanation) && isNonEmptyString(rawQ.explanation.summary)) {
    normalizedExplanation = {
      ...(rawQ.explanation as unknown as Explanation),
      summary: rawQ.explanation.summary.trim(),
    };
  } else {
    warnings.push(`${label}: Thiếu explanation.summary, đã tự động điền giá trị mặc định.`);
    normalizedExplanation = {
      ...(isRecord(rawQ.explanation) ? (rawQ.explanation as Partial<Explanation>) : {}),
      summary: 'Chưa có giải thích chi tiết cho câu hỏi này.',
    };
  }

  switch (qType) {
    case 'single_choice': {
      const optionIds = validateNamedItems(
        rawQ.options,
        `${qPath}.options`,
        label,
        index,
        qId,
        errors,
        'single_choice phải có danh sách options không rỗng.',
      );
      if (Array.isArray(rawQ.options) && rawQ.options.length === 1) {
        warnings.push(`${label}: Câu hỏi single_choice chỉ có 1 lựa chọn.`);
      }
      if (!isNonEmptyString(rawQ.correctOptionId)) {
        errors.push({
          path: `${qPath}.correctOptionId`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: Thiếu correctOptionId.`,
        });
      } else if (optionIds && !optionIds.has(rawQ.correctOptionId)) {
        errors.push({
          path: `${qPath}.correctOptionId`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: correctOptionId "${rawQ.correctOptionId}" không tồn tại trong options.`,
        });
      }
      break;
    }

    case 'multiple_choice': {
      const optionIds = validateNamedItems(
        rawQ.options,
        `${qPath}.options`,
        label,
        index,
        qId,
        errors,
        'multiple_choice phải có danh sách options không rỗng.',
      );
      const optionCount = Array.isArray(rawQ.options) ? rawQ.options.length : 0;

      if (
        typeof rawQ.requiredCount !== 'number' ||
        !Number.isInteger(rawQ.requiredCount) ||
        rawQ.requiredCount < 1
      ) {
        errors.push({
          path: `${qPath}.requiredCount`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: requiredCount phải là số nguyên >= 1.`,
        });
      } else if (optionCount > 0 && rawQ.requiredCount > optionCount) {
        errors.push({
          path: `${qPath}.requiredCount`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: requiredCount (${rawQ.requiredCount}) không được lớn hơn số lượng options (${optionCount}).`,
        });
      }

      if (!Array.isArray(rawQ.correctOptionIds) || rawQ.correctOptionIds.length === 0) {
        errors.push({
          path: `${qPath}.correctOptionIds`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: correctOptionIds phải là mảng không rỗng.`,
        });
      } else {
        const seenCorrect = new Set<string>();
        for (let idx = 0; idx < rawQ.correctOptionIds.length; idx += 1) {
          const cid = rawQ.correctOptionIds[idx];
          if (!isNonEmptyString(cid)) {
            errors.push({
              path: `${qPath}.correctOptionIds[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: correctOptionIds[${idx}] không hợp lệ.`,
            });
            continue;
          }
          if (seenCorrect.has(cid)) {
            errors.push({
              path: `${qPath}.correctOptionIds[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Trùng id "${cid}" trong correctOptionIds.`,
            });
          } else {
            seenCorrect.add(cid);
          }
          if (optionIds && !optionIds.has(cid)) {
            errors.push({
              path: `${qPath}.correctOptionIds[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: correctOptionIds chứa "${cid}" không tồn tại trong options.`,
            });
          }
        }

        if (
          typeof rawQ.requiredCount === 'number' &&
          Number.isInteger(rawQ.requiredCount) &&
          rawQ.correctOptionIds.length !== rawQ.requiredCount
        ) {
          errors.push({
            path: `${qPath}.correctOptionIds`,
            questionIndex: index,
            questionId: qId,
            message: `${label}: Số lượng correctOptionIds (${rawQ.correctOptionIds.length}) phải bằng requiredCount (${rawQ.requiredCount}).`,
          });
        }
      }
      break;
    }

    case 'matrix_tf': {
      if (!Array.isArray(rawQ.statements) || rawQ.statements.length === 0) {
        errors.push({
          path: `${qPath}.statements`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: matrix_tf phải có danh sách statements không rỗng.`,
        });
      } else {
        const stmtIds = new Set<string>();
        for (let idx = 0; idx < rawQ.statements.length; idx += 1) {
          const st = rawQ.statements[idx];
          if (!isRecord(st)) {
            errors.push({
              path: `${qPath}.statements[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: statement thứ ${idx + 1} không hợp lệ.`,
            });
            continue;
          }
          if (!isNonEmptyString(st.id)) {
            errors.push({
              path: `${qPath}.statements[${idx}].id`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: statement thứ ${idx + 1} thiếu id.`,
            });
          } else if (stmtIds.has(st.id)) {
            errors.push({
              path: `${qPath}.statements[${idx}].id`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Trùng statement id "${st.id}".`,
            });
          } else {
            stmtIds.add(st.id);
          }
          if (!isNonEmptyString(st.text)) {
            errors.push({
              path: `${qPath}.statements[${idx}].text`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: statement thứ ${idx + 1} thiếu nội dung text.`,
            });
          }
          if (typeof st.correct !== 'boolean') {
            errors.push({
              path: `${qPath}.statements[${idx}].correct`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: statement "${String(st.id ?? idx + 1)}" thiếu giá trị boolean correct.`,
            });
          }
        }
      }
      break;
    }

    case 'sequencing': {
      const itemIds = validateNamedItems(
        rawQ.items,
        `${qPath}.items`,
        label,
        index,
        qId,
        errors,
        'sequencing phải có danh sách items không rỗng.',
      );
      const itemCount = Array.isArray(rawQ.items) ? rawQ.items.length : 0;

      if (!Array.isArray(rawQ.correctOrder) || rawQ.correctOrder.length === 0) {
        errors.push({
          path: `${qPath}.correctOrder`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: correctOrder phải là mảng không rỗng.`,
        });
      } else {
        const seenOrder = new Set<string>();
        for (let idx = 0; idx < rawQ.correctOrder.length; idx += 1) {
          const oid = rawQ.correctOrder[idx];
          if (!isNonEmptyString(oid)) {
            errors.push({
              path: `${qPath}.correctOrder[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: correctOrder[${idx}] không hợp lệ.`,
            });
            continue;
          }
          if (seenOrder.has(oid)) {
            errors.push({
              path: `${qPath}.correctOrder[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Trùng id "${oid}" trong correctOrder.`,
            });
          } else {
            seenOrder.add(oid);
          }
          if (itemIds && !itemIds.has(oid)) {
            errors.push({
              path: `${qPath}.correctOrder[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: correctOrder chứa "${oid}" không tồn tại trong items.`,
            });
          }
        }
      }

      if (rawQ.requiredCount !== undefined) {
        if (
          typeof rawQ.requiredCount !== 'number' ||
          !Number.isInteger(rawQ.requiredCount) ||
          rawQ.requiredCount < 1
        ) {
          errors.push({
            path: `${qPath}.requiredCount`,
            questionIndex: index,
            questionId: qId,
            message: `${label}: requiredCount phải là số nguyên >= 1.`,
          });
        } else {
          if (itemCount > 0 && rawQ.requiredCount > itemCount) {
            errors.push({
              path: `${qPath}.requiredCount`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: requiredCount (${rawQ.requiredCount}) vượt quá số items (${itemCount}).`,
            });
          }
          if (
            Array.isArray(rawQ.correctOrder) &&
            rawQ.correctOrder.length !== rawQ.requiredCount
          ) {
            errors.push({
              path: `${qPath}.correctOrder`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Số bước trong correctOrder (${rawQ.correctOrder.length}) phải khớp với requiredCount (${rawQ.requiredCount}).`,
            });
          }
        }
      }
      break;
    }

    case 'matching': {
      const sourceIds = validateNamedItems(
        rawQ.sources,
        `${qPath}.sources`,
        label,
        index,
        qId,
        errors,
        'matching phải có danh sách sources không rỗng.',
      );

      if (!Array.isArray(rawQ.targets) || rawQ.targets.length === 0) {
        errors.push({
          path: `${qPath}.targets`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: matching phải có danh sách targets không rỗng.`,
        });
      } else {
        const targetIds = new Set<string>();
        const usedSources = new Set<string>();
        for (let idx = 0; idx < rawQ.targets.length; idx += 1) {
          const tgt = rawQ.targets[idx];
          if (!isRecord(tgt)) {
            errors.push({
              path: `${qPath}.targets[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: target thứ ${idx + 1} không hợp lệ.`,
            });
            continue;
          }
          if (!isNonEmptyString(tgt.id)) {
            errors.push({
              path: `${qPath}.targets[${idx}].id`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: target thứ ${idx + 1} thiếu id.`,
            });
          } else if (targetIds.has(tgt.id)) {
            errors.push({
              path: `${qPath}.targets[${idx}].id`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Trùng target id "${tgt.id}".`,
            });
          } else {
            targetIds.add(tgt.id);
          }

          if (!isNonEmptyString(tgt.text)) {
            errors.push({
              path: `${qPath}.targets[${idx}].text`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: target thứ ${idx + 1} thiếu nội dung text.`,
            });
          }

          if (!isNonEmptyString(tgt.correctSourceId)) {
            errors.push({
              path: `${qPath}.targets[${idx}].correctSourceId`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: target "${String(tgt.id ?? idx + 1)}" thiếu correctSourceId.`,
            });
          } else if (sourceIds && !sourceIds.has(tgt.correctSourceId)) {
            errors.push({
              path: `${qPath}.targets[${idx}].correctSourceId`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: target "${String(tgt.id ?? idx + 1)}" tham chiếu correctSourceId "${tgt.correctSourceId}" không tồn tại trong sources.`,
            });
          } else {
            if (rawQ.allowReuse === false && usedSources.has(tgt.correctSourceId)) {
              warnings.push(
                `${label}: allowReuse=false nhưng source "${tgt.correctSourceId}" được dùng cho nhiều target.`,
              );
            }
            usedSources.add(tgt.correctSourceId);
          }
        }
      }
      break;
    }

    case 'hotspot_table': {
      const allCellIds = new Set<string>();
      const selectableCellIds = new Set<string>();

      if (!isRecord(rawQ.grid) || !Array.isArray(rawQ.grid.rows) || rawQ.grid.rows.length === 0) {
        errors.push({
          path: `${qPath}.grid.rows`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: hotspot_table phải có grid.rows không rỗng.`,
        });
      } else {
        for (let rIdx = 0; rIdx < rawQ.grid.rows.length; rIdx += 1) {
          const row = rawQ.grid.rows[rIdx];
          if (!isRecord(row) || !Array.isArray(row.cells) || row.cells.length === 0) {
            errors.push({
              path: `${qPath}.grid.rows[${rIdx}].cells`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Hàng #${rIdx + 1} của grid phải có cells không rỗng.`,
            });
            continue;
          }
          for (let cIdx = 0; cIdx < row.cells.length; cIdx += 1) {
            const cell = row.cells[cIdx];
            if (!isRecord(cell)) {
              errors.push({
                path: `${qPath}.grid.rows[${rIdx}].cells[${cIdx}]`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: Ô [${rIdx + 1}, ${cIdx + 1}] không hợp lệ.`,
              });
              continue;
            }
            if (!isNonEmptyString(cell.id)) {
              errors.push({
                path: `${qPath}.grid.rows[${rIdx}].cells[${cIdx}].id`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: Ô [${rIdx + 1}, ${cIdx + 1}] thiếu id.`,
              });
              continue;
            }
            if (allCellIds.has(cell.id)) {
              errors.push({
                path: `${qPath}.grid.rows[${rIdx}].cells[${cIdx}].id`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: Trùng cell id "${cell.id}" trong grid.`,
              });
            } else {
              allCellIds.add(cell.id);
              const isSelectable =
                cell.selectable === true ||
                (cell.selectable === undefined && cell.tone !== 'header');
              if (isSelectable) {
                selectableCellIds.add(cell.id);
              }
            }
            if (!isNonEmptyString(cell.label)) {
              errors.push({
                path: `${qPath}.grid.rows[${rIdx}].cells[${cIdx}].label`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: Ô "${cell.id}" thiếu label.`,
              });
            }
          }
        }
      }

      if (!Array.isArray(rawQ.correctCellIds) || rawQ.correctCellIds.length === 0) {
        errors.push({
          path: `${qPath}.correctCellIds`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: correctCellIds phải là mảng không rỗng.`,
        });
      } else {
        const seenCorrectCells = new Set<string>();
        for (let idx = 0; idx < rawQ.correctCellIds.length; idx += 1) {
          const cid = rawQ.correctCellIds[idx];
          if (!isNonEmptyString(cid)) {
            errors.push({
              path: `${qPath}.correctCellIds[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: correctCellIds[${idx}] không hợp lệ.`,
            });
            continue;
          }
          if (seenCorrectCells.has(cid)) {
            errors.push({
              path: `${qPath}.correctCellIds[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Trùng cell id "${cid}" trong correctCellIds.`,
            });
          } else {
            seenCorrectCells.add(cid);
          }

          if (allCellIds.size > 0) {
            if (!allCellIds.has(cid)) {
              errors.push({
                path: `${qPath}.correctCellIds[${idx}]`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: correctCellIds chứa "${cid}" không tồn tại trong grid.`,
              });
            } else if (!selectableCellIds.has(cid)) {
              errors.push({
                path: `${qPath}.correctCellIds[${idx}]`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: Ô "${cid}" có selectable=false hoặc tone="header", không thể là đáp án chọn được.`,
              });
            }
          }
        }
      }

      if (rawQ.requiredSelections !== undefined) {
        if (
          typeof rawQ.requiredSelections !== 'number' ||
          !Number.isInteger(rawQ.requiredSelections) ||
          rawQ.requiredSelections < 1
        ) {
          errors.push({
            path: `${qPath}.requiredSelections`,
            questionIndex: index,
            questionId: qId,
            message: `${label}: requiredSelections phải là số nguyên >= 1.`,
          });
        } else {
          if (selectableCellIds.size > 0 && rawQ.requiredSelections > selectableCellIds.size) {
            errors.push({
              path: `${qPath}.requiredSelections`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: requiredSelections (${rawQ.requiredSelections}) vượt quá số ô có thể chọn (${selectableCellIds.size}).`,
            });
          }
          if (
            Array.isArray(rawQ.correctCellIds) &&
            rawQ.correctCellIds.length !== rawQ.requiredSelections
          ) {
            errors.push({
              path: `${qPath}.correctCellIds`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: Số lượng correctCellIds (${rawQ.correctCellIds.length}) phải bằng requiredSelections (${rawQ.requiredSelections}).`,
            });
          }
        }
      }
      break;
    }

    case 'dropdown_fill': {
      const templateStr = isNonEmptyString(rawQ.template) ? rawQ.template : '';
      if (!templateStr) {
        errors.push({
          path: `${qPath}.template`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: dropdown_fill thiếu chuỗi template chứa {{id}}.`,
        });
      }

      if (!Array.isArray(rawQ.blanks) || rawQ.blanks.length === 0) {
        errors.push({
          path: `${qPath}.blanks`,
          questionIndex: index,
          questionId: qId,
          message: `${label}: dropdown_fill phải có danh sách blanks không rỗng.`,
        });
      } else {
        const blankIds = new Set<string>();
        for (let idx = 0; idx < rawQ.blanks.length; idx += 1) {
          const blank = rawQ.blanks[idx];
          if (!isRecord(blank)) {
            errors.push({
              path: `${qPath}.blanks[${idx}]`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: blank thứ ${idx + 1} không hợp lệ.`,
            });
            continue;
          }
          if (!isNonEmptyString(blank.id)) {
            errors.push({
              path: `${qPath}.blanks[${idx}].id`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: blank thứ ${idx + 1} thiếu id.`,
            });
          } else {
            if (blankIds.has(blank.id)) {
              errors.push({
                path: `${qPath}.blanks[${idx}].id`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: Trùng blank id "${blank.id}".`,
              });
            } else {
              blankIds.add(blank.id);
            }

            if (templateStr && !templateStr.includes(`{{${blank.id}}}`)) {
              errors.push({
                path: `${qPath}.template`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: template không chứa placeholder "{{${blank.id}}}" cho blank "${blank.id}".`,
              });
            }
          }

          if (!Array.isArray(blank.options) || blank.options.length === 0) {
            errors.push({
              path: `${qPath}.blanks[${idx}].options`,
              questionIndex: index,
              questionId: qId,
              message: `${label}: blank "${String(blank.id ?? idx + 1)}" phải có danh sách options không rỗng.`,
            });
          } else {
            const validOpts = blank.options.filter((o): o is string => isNonEmptyString(o));
            if (validOpts.length !== blank.options.length) {
              errors.push({
                path: `${qPath}.blanks[${idx}].options`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: options của blank "${String(blank.id ?? idx + 1)}" chứa giá trị rỗng hoặc không phải chuỗi.`,
              });
            }
            if (!isNonEmptyString(blank.correctOption)) {
              errors.push({
                path: `${qPath}.blanks[${idx}].correctOption`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: blank "${String(blank.id ?? idx + 1)}" thiếu correctOption.`,
              });
            } else if (!blank.options.includes(blank.correctOption)) {
              errors.push({
                path: `${qPath}.blanks[${idx}].correctOption`,
                questionIndex: index,
                questionId: qId,
                message: `${label}: correctOption "${blank.correctOption}" của blank "${String(blank.id ?? idx + 1)}" không nằm trong options.`,
              });
            }
          }
        }
      }
      break;
    }
  }

  return {
    ...(rawQ as unknown as ExamQuestion),
    id: qId,
    domainId,
    objectiveId,
    explanation: normalizedExplanation,
  };
}

/**
 * Validates and normalizes an ExamDeck from raw JSON text or a parsed object.
 * Enforces 1..100 questions and full referential integrity across all 7 question types.
 */
export function validateExamDeck(rawInput: string | unknown): ValidationResult {
  const { parsed, parseError } = normalizeExamDeckInput(rawInput);
  if (parseError) {
    return {
      valid: false,
      errors: [{ path: '$', message: parseError }],
      warnings: [],
    };
  }

  if (!isRecord(parsed)) {
    return {
      valid: false,
      errors: [
        {
          path: '$',
          message:
            'Dữ liệu bộ đề phải là một đối tượng JSON (ExamDeck), không phải mảng hoặc giá trị đơn.',
        },
      ],
      warnings: [],
    };
  }

  const errors: ValidationIssue[] = [];
  const warnings: string[] = [];

  const title = isNonEmptyString(parsed.title) ? parsed.title.trim() : '';
  if (!title) {
    errors.push({
      path: 'title',
      message: 'Thiếu tiêu đề bộ đề (title).',
    });
  }

  let track: ExamTrack = 'CUSTOM';
  if (!isNonEmptyString(parsed.track) || !VALID_TRACKS.includes(parsed.track as ExamTrack)) {
    errors.push({
      path: 'track',
      message:
        'Thiếu hoặc sai trường track (chỉ chấp nhận "GEN_AI", "ITS_AI", hoặc "CUSTOM").',
    });
  } else {
    track = parsed.track as ExamTrack;
  }

  let language: 'vi' | 'en' | 'bilingual' = 'vi';
  if (parsed.language === undefined || parsed.language === null) {
    warnings.push('Thiếu trường language, tự động đặt thành "vi".');
  } else if (
    typeof parsed.language !== 'string' ||
    !VALID_LANGUAGES.includes(parsed.language as 'vi' | 'en' | 'bilingual')
  ) {
    errors.push({
      path: 'language',
      message: 'Trường language chỉ chấp nhận "vi", "en", hoặc "bilingual".',
    });
  } else {
    language = parsed.language as 'vi' | 'en' | 'bilingual';
  }

  let durationMinutes = 50;
  if (parsed.durationMinutes === undefined || parsed.durationMinutes === null) {
    warnings.push('Thiếu durationMinutes, tự động đặt mặc định 50 phút.');
  } else if (
    typeof parsed.durationMinutes !== 'number' ||
    !Number.isFinite(parsed.durationMinutes) ||
    parsed.durationMinutes <= 0
  ) {
    errors.push({
      path: 'durationMinutes',
      message: 'durationMinutes phải là số phút dương (> 0).',
    });
  } else {
    durationMinutes = parsed.durationMinutes;
  }

  let passScore = 700;
  if (parsed.passScore === undefined || parsed.passScore === null) {
    warnings.push('Thiếu passScore, tự động đặt mặc định 700.');
  } else if (
    typeof parsed.passScore !== 'number' ||
    !Number.isFinite(parsed.passScore) ||
    parsed.passScore < 0 ||
    parsed.passScore > 1000
  ) {
    errors.push({
      path: 'passScore',
      message: 'passScore phải nằm trong khoảng 0–1000.',
    });
  } else {
    passScore = parsed.passScore;
  }

  const normalizedQuestions: ExamQuestion[] = [];

  if (!Array.isArray(parsed.questions)) {
    errors.push({
      path: 'questions',
      message: 'Trường questions phải là một mảng các câu hỏi.',
    });
  } else if (parsed.questions.length === 0) {
    errors.push({
      path: 'questions',
      message: 'Bộ đề phải có ít nhất 1 câu hỏi.',
    });
  } else if (parsed.questions.length > MAX_QUESTIONS_PER_DECK) {
    errors.push({
      path: 'questions',
      message: `Bộ đề có ${parsed.questions.length} câu hỏi, vượt quá giới hạn tối đa ${MAX_QUESTIONS_PER_DECK} câu hỏi cho mỗi bộ đề. Vui lòng tách nhỏ bộ đề trước khi nạp.`,
    });
  } else {
    const seenIds = new Set<string>();
    for (let i = 0; i < parsed.questions.length; i += 1) {
      const validatedQ = validateQuestion(
        parsed.questions[i],
        i,
        seenIds,
        errors,
        warnings,
      );
      if (validatedQ) {
        normalizedQuestions.push(validatedQ);
      }
    }
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      warnings,
    };
  }

  const nowIso = new Date().toISOString();
  const deckId = isNonEmptyString(parsed.id)
    ? parsed.id.trim()
    : `${slugifyId(title)}-${Date.now().toString(36)}`;
  if (!isNonEmptyString(parsed.id)) {
    warnings.push(`Thiếu id bộ đề, tự động gán "${deckId}".`);
  }

  const deck: ExamDeck = {
    ...(parsed as unknown as ExamDeck),
    id: deckId,
    title,
    track,
    language,
    durationMinutes,
    passScore,
    createdAt: isNonEmptyString(parsed.createdAt) ? parsed.createdAt : nowIso,
    updatedAt: isNonEmptyString(parsed.updatedAt) ? parsed.updatedAt : nowIso,
    questions: normalizedQuestions,
  };

  return {
    valid: true,
    deck,
    errors: [],
    warnings,
  };
}
