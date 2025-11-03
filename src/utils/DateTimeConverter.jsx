export const convertToIST = (dateInput) => {
  try {
    const date = new Date(dateInput);

    if (isNaN(date)) {
      throw new Error("Invalid date format");
    }

    const options = {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };

    const indiaDateString = date.toLocaleString("en-IN", options);

    return indiaDateString;
  } catch (error) {
    console.warn("convertToIST Error:", error.message);
    return null;
  }
};

export const convertToISTDate = (dateInput) => {
  try {
    const date = new Date(dateInput);

    if (isNaN(date)) {
      throw new Error("Invalid date format");
    }

    const options = {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour12: false,
    };

    const indiaDateString = date.toLocaleString("en-IN", options);

    return indiaDateString;
  } catch (error) {
    console.warn("convertToIST Error:", error.message);
    return null;
  }
};