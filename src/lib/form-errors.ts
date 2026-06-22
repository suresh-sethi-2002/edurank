type ErrorBody = {
  error?: string | {
    fieldErrors?: Record<string, string[]>;
    formErrors?: string[];
  };
};

export async function getSaveErrorMessage(response: Response, fallback: string) {
  try {
    const body = await response.json() as ErrorBody;

    if (typeof body.error === "string") {
      return body.error;
    }

    const fieldErrors = body.error?.fieldErrors;
    if (fieldErrors) {
      const messages = Object.entries(fieldErrors)
        .flatMap(([field, errors]) => errors.map((error) => `${field}: ${error}`));

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    const formErrors = body.error?.formErrors;
    if (formErrors?.length) {
      return formErrors.join(" ");
    }
  } catch {
    return fallback;
  }

  return fallback;
}
