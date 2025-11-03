export const isSameISTDate = (date1, date2) => {
  try {
    if (!date1 || !date2) return false;

    // Convert both strings to UTC date objects
    const utc1 = new Date(date1);
    const utc2 = new Date(date2);
    if (isNaN(utc1) || isNaN(utc2)) return false;

    // Convert to IST manually
    const toISTDateOnly = (utcDate) => {
      const utcTime = utcDate.getTime();
      const istOffsetMs = 5.5 * 60 * 60 * 1000;
      const istDate = new Date(utcTime + istOffsetMs);

      // Format as YYYY-MM-DD using IST values (not ISO string)
      return `${istDate.getUTCFullYear()}-${String(
        istDate.getUTCMonth() + 1
      ).padStart(2, "0")}-${String(istDate.getUTCDate()).padStart(2, "0")}`;
    };

    const ist1 = toISTDateOnly(utc1);
    const ist2 = toISTDateOnly(utc2);

    return ist1 === ist2;
  } catch (e) {
    console.error("isSameISTDate error:", e);
    return false;
  }
};
