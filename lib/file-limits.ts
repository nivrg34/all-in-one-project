export const MAX_OPERATION_SIZE_BYTES = 50 * 1024 * 1024;
export const MAX_OPERATION_SIZE_LABEL = "50 MB";

export function getOperationSizeError(
  files: readonly Pick<File, "size">[],
): string | null {
  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  return totalBytes > MAX_OPERATION_SIZE_BYTES
    ? `Selected files exceed the ${MAX_OPERATION_SIZE_LABEL} total limit. Choose fewer or smaller files.`
    : null;
}
