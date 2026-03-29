function maskSensitiveData(text = "") {
  return text
    .replace(/\b\d{12}\b/g, "XXXX-XXXX-XXXX")
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "XXXX XXXX XXXX")
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "XXXXX9999X");
}

module.exports = {
  maskSensitiveData
};
