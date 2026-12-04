"use client";

export function CombinationLock({ style, size, value, label, onChange }: {
  style: "wheels" | "keypad" | "sliders";
  size: number;
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  const count = Array.from({ length: size }, (_, index) => index);
  const digit = (index: number) => Number(value[index] ?? "0");

  function setDigit(index: number, next: number) {
    onChange(count.map((n) => n === index ? (next + 10) % 10 : digit(n)).join(""));
  }

  if (style === "keypad") {
    function enter(key: string) {
      if (key === "Backspace") onChange(value.slice(0, -1));
      else if (/^[0-9]$/.test(key) && value.length < size) onChange(value + key);
    }
    return (
      <div className="escape-combination" role="group" aria-label={label}
        onKeyDown={(event) => {
          if (event.key === "Backspace" || /^[0-9]$/.test(event.key)) {
            event.preventDefault();
            enter(event.key);
          }
        }}>
        <output className="escape-combination-display" aria-label={label}>
          {count.map((index) => <span key={index}>{value[index] ?? "·"}</span>)}
        </output>
        <div className="escape-keypad">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((key) => (
            <button type="button" className="escape-mechanism-tile" key={key} onClick={() => enter(key)}>{key}</button>
          ))}
          <button type="button" className="escape-mechanism-tile" aria-label="⌫" onClick={() => enter("Backspace")}>⌫</button>
        </div>
      </div>
    );
  }

  return (
    <div className="escape-combination escape-lock-controls" data-lock={style} role="group" aria-label={label}>
      {count.map((index) => style === "sliders" ? (
        <label key={index} className="escape-lock-slider">
          <span className="sr-only">{label} {index + 1}</span>
          <output>{digit(index)}</output>
          <input type="range" min={0} max={9} step={1} value={digit(index)} onChange={(e) => setDigit(index, Number(e.target.value))} />
        </label>
      ) : (
        <div key={index} className="escape-lock-wheel" role="group" aria-label={`${label} ${index + 1}`}>
          <button type="button" className="escape-mechanism-tile" onClick={() => setDigit(index, digit(index) + 1)}>+</button>
          <output aria-live="polite">{digit(index)}</output>
          <button type="button" className="escape-mechanism-tile" onClick={() => setDigit(index, digit(index) - 1)}>−</button>
        </div>
      ))}
    </div>
  );
}
