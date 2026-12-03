
export function formValidition(inputType, value, fieldType = "input") {

  // Select Validation
  if (fieldType === "select") {
    const selectValid = value !== "" && value !== null && value !== undefined;

    return { selectValid };
  }

  // Input Validation
  switch (inputType) {
    case "email": {
      const emailRegex = /\w+b*@(gmail|yahoo).com/i;
      const emailValid = emailRegex.test(value);

      const message = emailValid
        ? "Valid Email"
        : "Email Not Valid, Please Try Again";

      return { emailValid, message };
    }

    case "password": {
      const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
      const passwordValid = passwordRegex.test(value);

      const message = passwordValid
        ? "Valid Password"
        : "Password must be at least 8 characters and include a capital letter, a special character (@ or #), and a number.";

      return { passwordValid, message };
    }

    case "tel": {
      const phoneRegex = /^\d{11}$/;
      const phoneValid = phoneRegex.test(value);

      const message = phoneValid
        ? ""
        : "Phone must be 11 Numbers, And Starting (010 - 011 - 012 - 015)";

      return { phoneValid, message };
    }

    case "number": {
      const numberRegex = /\d{1}/;
      const numberValid = numberRegex.test(value);

      const message = numberValid
        ? ""
        : "Make sure the text is written correctly.";

      return { numberValid, message };
    }

    case "text": {
      const textValid = value.trim().length >= 4;

      const message = textValid
        ? ""
        : "Make sure the text is written correctly.";

      return { textValid, message };
    }

    default:
      return {
        isValid: false,
        message: null,
      };
  }
}
