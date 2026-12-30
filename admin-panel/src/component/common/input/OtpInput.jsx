import React, { useRef, useEffect } from "react";
import Input from "./Input";

const OtpInput = ({ length = 6, value = "", onChange }) => {
  const inputs = useRef([]);

  useEffect(() => {
    inputs.current = inputs.current.slice(0, length);
  }, [length]);

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, "");
    if (!val) return;

    const newValue = value.split("");
    newValue[index] = val[val.length - 1];
    onChange(newValue.join(""));

    if (val && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newValue = value.split("");
      newValue[index] = "";
      onChange(newValue.join(""));

      if (index > 0) {
        inputs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pastedData) {
      onChange(pastedData);
      const focusIndex = Math.min(pastedData.length, length - 1);
      inputs.current[focusIndex]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2 w-full mx-auto" onPaste={handlePaste}>
      {Array.from({ length }).map((_, index) => (
        <div key={index} className="w-10 sm:w-11">
          <Input
            ref={(el) => (inputs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value[index] || ""}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onFocus={(e) => e.target.select()}
            className="text-center text-base font-semibold !px-0"
          />
        </div>
      ))}
    </div>
  );
};

export default OtpInput;
