import assert from "node:assert/strict";
import test from "node:test";
import {
  getOperationSizeError,
  MAX_OPERATION_SIZE_BYTES,
} from "../lib/file-limits.ts";

test("operation size validation accepts the limit and rejects anything larger", () => {
  assert.equal(
    getOperationSizeError([{ size: MAX_OPERATION_SIZE_BYTES }]),
    null,
  );
  assert.match(
    getOperationSizeError([{ size: MAX_OPERATION_SIZE_BYTES + 1 }]),
    /50 MB total limit/,
  );
});
