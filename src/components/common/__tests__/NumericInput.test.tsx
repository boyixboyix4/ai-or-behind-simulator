import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NumericInput } from '../NumericInput';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('NumericInput', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  function setNativeInputValue(input: HTMLInputElement, nextValue: string) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    setter?.call(input, nextValue);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  it('allows clearing to empty string on Backspace without trapping min, then clamps on blur', () => {
    const onChange = vi.fn();
    act(() => {
      root.render(
        <NumericInput value={45} min={5} max={180} onChange={onChange} />,
      );
    });

    const input = container.querySelector('input')!;
    expect(input.value).toBe('45');

    act(() => {
      input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    });
    act(() => {
      setNativeInputValue(input, '4');
    });
    expect(input.value).toBe('4'); // Does NOT snap to "5" mid-typing

    act(() => {
      setNativeInputValue(input, '');
    });
    expect(input.value).toBe(''); // Remains empty so user can type cleanly

    act(() => {
      input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
    expect(input.value).toBe('5');
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it('lets user clear "50" and type "30" without trapping "5"', () => {
    const onChange = vi.fn();
    act(() => {
      root.render(
        <NumericInput value={50} min={5} max={180} onChange={onChange} />,
      );
    });

    const input = container.querySelector('input')!;
    act(() => {
      input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    });
    act(() => {
      setNativeInputValue(input, '');
    });
    expect(input.value).toBe('');

    act(() => {
      setNativeInputValue(input, '3');
    });
    expect(input.value).toBe('3');

    act(() => {
      setNativeInputValue(input, '30');
    });
    expect(input.value).toBe('30');
    expect(onChange).toHaveBeenLastCalledWith(30);
  });

  it('allows typing > max temporarily and clamps to max on blur or Enter', () => {
    const onChange = vi.fn();
    act(() => {
      root.render(
        <NumericInput value={20} min={1} max={100} onChange={onChange} />,
      );
    });

    const input = container.querySelector('input')!;
    act(() => {
      input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    });
    act(() => {
      setNativeInputValue(input, '250');
    });
    expect(input.value).toBe('250');

    act(() => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
    });
    expect(input.value).toBe('100');
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  it('supports ArrowUp and ArrowDown stepping within bounds', () => {
    const onChange = vi.fn();
    act(() => {
      root.render(
        <NumericInput value={1} min={1} max={10} onChange={onChange} />,
      );
    });

    const input = container.querySelector('input')!;
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      );
    });
    expect(input.value).toBe('2');
    expect(onChange).toHaveBeenLastCalledWith(2);

    act(() => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
    });
    expect(input.value).toBe('1');
    expect(onChange).toHaveBeenLastCalledWith(1);
  });
});
