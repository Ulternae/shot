const formatCaptureDate = (value: Date | string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

const formatCaptureCoordinate = (value: number) => value.toFixed(6);

const formatCaptureFileSize = (value: null | number) => {
  if (value == null) {
    return "-";
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${Math.round(value / 1024)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
};

const shortenCaptureHash = (value: null | string | undefined) =>
  value ? `${value.slice(0, 12)}...${value.slice(-8)}` : "-";

export {
  formatCaptureCoordinate,
  formatCaptureDate,
  formatCaptureFileSize,
  shortenCaptureHash,
};
