import React, { useState, useRef, useId } from "react";
import { Upload, X, Eye, EyeOff } from "../icons";
import InfoTooltip from "../tooltip/InfoTooltip";
import TimePicker12H from "../timePicker/TimePicker12H";

const FileInput = ({
  label,
  error,
  onFilesChange,
  multiple = true,
  accept = "image/*,.pdf",
  maxFiles = 12,
}) => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef(null);

  const addFiles = (newFileList) => {
    const newFiles = Array.from(newFileList).map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
      name: f.name,
      type: f.type.startsWith("image/") ? "image" : "pdf",
    }));
    const updated = [...files, ...newFiles].slice(0, maxFiles);
    setFiles(updated);
    onFilesChange?.(updated);
  };

  const removeFile = (idx) => {
    const updated = files.filter((_, i) => i !== idx);
    setFiles(updated);
    onFilesChange?.(updated);
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${
          isDragging
            ? "border-brand-primary bg-brand-primary-subdued"
            : error
              ? "border-status-danger"
              : "border-border-emphasis hover:border-brand-primary"
        }`}
      >
        <Upload
          size={28}
          className={`mb-2 ${
            isDragging
              ? "text-brand-primary"
              : error
                ? "text-status-danger"
                : "text-text-muted"
          }`}
        />
        <p className="text-sm text-text-secondary font-medium">
          {isDragging ? "Drop files here..." : label || "Click or drag & drop files"}
        </p>
        <p className="text-xs text-text-muted mt-1">Maximum {maxFiles} files.</p>
        <input
          ref={fileRef}
          type="file"
          multiple={multiple}
          accept={accept}
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>
      {error && (
        <div className="flex justify-start mt-1 px-1">
          <span className="text-xs text-status-danger font-medium">{error}</span>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-text-muted mb-2">{files.length} file(s) selected</p>
          <div className="flex flex-wrap gap-2">
            {files.map((file, idx) => (
              <div
                key={idx}
                className="relative group w-16 h-14 rounded-sm overflow-hidden border border-border-default"
              >
                {file.type === "image" ? (
                  <img src={file.preview} alt={file.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-status-danger-subdued flex items-center justify-center">
                    <span className="text-xs text-status-danger font-semibold">PDF</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(idx);
                  }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 bg-status-danger text-text-inverted rounded-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Input = ({
  type = "text",
  id: providedId,
  label,
  required,
  options = [],
  endIcon,
  startIcon,
  placeholder = "",
  className = "",
  onFilesChange,
  multiple = true,
  accept = "image/*,.pdf",
  maxFiles = 12,
  error,
  tooltip,
  tooltipPosition = "top",
  ...props
}) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const [showPassword, setShowPassword] = useState(false);

  if (type === "file") {
    return (
      <FileInput
        label={label}
        error={error}
        onFilesChange={onFilesChange}
        multiple={multiple}
        accept={accept}
        maxFiles={maxFiles}
      />
    );
  }

  const inputType = type === "password" && showPassword ? "text" : type;

  const baseInputClass = `w-full bg-surface-elevated border ${
    error
      ? "border-status-danger focus:border-status-danger focus:ring-status-danger/20"
      : "border-border-default focus:border-brand-primary focus:ring-brand-primary/15"
  } rounded-md text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 transition ${
    startIcon ? "pl-10" : "pl-3"
  } ${endIcon || type === "password" ? "pr-10" : "pr-3"} py-2 ${className}`;

  return (
    <div className="w-full">
      {label && (
        <div className="flex items-center gap-1.5 mb-1.5">
          <label htmlFor={id} className="text-xs sm:text-sm font-medium text-text-secondary">
            {label}
            {required && <span className="text-status-danger ml-0.5">*</span>}
          </label>
          {tooltip && <InfoTooltip text={tooltip} preferredPosition={tooltipPosition} />}
        </div>
      )}

      <div className="relative flex items-center">
        {startIcon && (
          <span className="absolute left-3 text-text-muted pointer-events-none flex items-center">
            {startIcon}
          </span>
        )}

        {type === "textarea" ? (
          <textarea
            id={id}
            placeholder={placeholder}
            className={`${baseInputClass} min-h-[96px] resize-y`}
            {...props}
          />
        ) : type === "select" ? (
          <select id={id} className={baseInputClass} {...props}>
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt, idx) => {
              const val = typeof opt === "object" ? opt.value : opt;
              const lbl = typeof opt === "object" ? opt.label : opt;
              return (
                <option key={idx} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        ) : type === "time" ? (
          <TimePicker12H
            value={props.value}
            onChange={props.onChange}
            placeholder={placeholder}
            error={error}
            className={className}
          />
        ) : (
          <input
            id={id}
            type={inputType}
            placeholder={placeholder}
            className={baseInputClass}
            {...props}
          />
        )}

        {type === "password" ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 text-text-muted hover:text-text-primary transition"
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        ) : (
          endIcon && (
            <span className="absolute right-3 text-text-muted flex items-center">{endIcon}</span>
          )
        )}
      </div>

      {error && <p className="text-xs text-status-danger font-medium mt-1 px-0.5">{error}</p>}
    </div>
  );
};

export default Input;
