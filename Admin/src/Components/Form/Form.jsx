
import { useState } from "react";

import styles from "./Form.module.css";

import { IoIosSearch } from "react-icons/io";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { MdOutlineMailOutline } from "react-icons/md";

import useFormLogic from "../../UI_Logic/FormLogic";
import { useLanguage } from "../../context/LanguageContext";

export function Form({
  children,
  onSubmit,
  width,
  classess,
}) {

  const { language } = useLanguage();

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className={`${styles.form}
      ${width}
      ${classess}
      ${language === "ar" ? styles.rtl : styles.ltr}
      `}
    >
      {children}
    </form>
  );
}

export function FieldInputGroup({
  label = {},
  inputOptions = {},
  note = "",
  classess,
  handleShowPassword,
  showPassword,
}) {

  const { language } = useLanguage();
  const { statusMessage, handleChange } = useFormLogic();


  return (
    <div className={`${styles.fieldInputGroup} ${classess}`}>


      {Object.keys(label).length > 0 &&
        <div className={styles.fieldInputGroupTop}>
          <label htmlFor={inputOptions.id}>{label.name}</label>
          {note && <span>{note}</span>}
        </div>
      }

      <div className={styles.fieldInputGroupDown}>
        <input
          className={`
            ${styles.input}
            ${inputOptions.type}
            ${(inputOptions.value?.length ?? 0) === 0
              ? styles.notFocus
              : styles.focus}
            ${!statusMessage && inputOptions.value?.length > 0
              ? styles.valid
              : statusMessage && inputOptions.value?.length > 0
                ? styles.inValid
                : ""}
          `}
          id={inputOptions.id}
          placeholder={inputOptions.placeholder}
          type={
            inputOptions.type === "password" && showPassword
              ? "text"
              : inputOptions.type
          }
          value={inputOptions.value ?? ""}
          required={inputOptions.required ?? false}
          disabled={inputOptions.disabled ?? false}
          readOnly={inputOptions.readOnly ?? false}
          minLength={inputOptions.minLength}
          maxLength={inputOptions.maxLength}
          onChange={(e) => {
            inputOptions.onChange?.(e);
          }}
          onInput={(e) => {
            handleChange(e.target.value, inputOptions);
          }}
          onBlur={(e) => {
            inputOptions.onBlur?.(e);
          }}
          onFocus={inputOptions.onFocus}
          autoFocus={inputOptions.focus ?? false}
          min={inputOptions.min}
          max={inputOptions.max}
          step={inputOptions.step}
          ref={inputOptions.ref}
        />

        <span className={styles.statusMessage}>
          {statusMessage}
        </span>

        <span className={`${styles.icon} ${language === "ar" ? styles.rtl : styles.ltr}`} >
          {inputOptions.type === "search" && (
            <IoIosSearch size={24} />
          )}

          {inputOptions.type === "email" && (
            <MdOutlineMailOutline size={24} />
          )}

          {inputOptions.type === "password" && showPassword && (
            <FaRegEye
              className={styles.clicked}
              size={24}
              onClick={handleShowPassword}
            />
          )}

          {inputOptions.type === "password" && !showPassword && (
            <FaRegEyeSlash
              className={styles.clicked}
              size={24}
              onClick={handleShowPassword}
            />
          )}
        </span>
      </div>
    </div>
  );
}

export function FieldSelectGroup({
  label = {},
  selectOptions = {},
}) {
  const { statusMessage, handleChange } = useFormLogic();

  return (
    <div
      className={`${styles.fieldSelectGroup}
        ${!statusMessage && selectOptions.value != ""
          ? styles.valid
          : statusMessage && selectOptions.value != ""
            ? styles.inValid
            : ""}
      `}
    >
      <div className={styles.fieldSelectGroupTop}>
        <label htmlFor={selectOptions.id}>{label.name}</label>
      </div>

      <div className={styles.fieldSelectGroupDown}>
        <select
          className={
            selectOptions.valid ? styles.valid : styles.inValid
          }
          id={selectOptions.id}
          value={selectOptions.value ?? ""}
          required={selectOptions.required ?? false}
          onChange={(e) => {
            selectOptions.onChange?.(e);
            handleChange(e.target.value, selectOptions);
          }}
        >
          <option value="" disabled>
            {selectOptions.startValue}
          </option>

          {selectOptions.selectList.map((option, i) => (
            <option
              value={option.key ?? option.value}
              key={option.key ?? option.value ?? i}
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function Textarea({
  label = {},
  textAreaOptions = {},
  classess,
}) {
  return (
    <div className={`${styles.textArea} ${classess}`}>
      <label htmlFor={textAreaOptions.id}>
        {label.name}
      </label>

      <textarea
        id={textAreaOptions.id}
        placeholder={textAreaOptions.placeholder}
        value={textAreaOptions.value ?? ""}
        onChange={(e) => {
          textAreaOptions.onChange?.(e);
        }}
        required={textAreaOptions.required ?? false}
        maxLength={textAreaOptions.maxLength}
        minLength={textAreaOptions.minLength}
        disabled={textAreaOptions.disabled}
      />
    </div>
  );
}

export function Hint({ statusMessage, valid }) {
  return (
    <span
      className={`${styles.statusMessage} ${valid ? styles.valid : styles.inValid
        }`}
    >
      {statusMessage}
    </span>
  );
}
