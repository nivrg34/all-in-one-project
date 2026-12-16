import {
  Unzip,
  UnzipInflate,
  UnzipPassThrough,
  strFromU8,
} from "fflate";

export type SpreadsheetSheet = {
  name: string;
  rows: string[][];
};

const MAX_COMPRESSED_SIZE = 50 * 1024 * 1024;
const MAX_XML_SIZE = 32 * 1024 * 1024;
const MAX_XML_FILES = 32;
const MAX_SHEETS = 20;
const MAX_ROWS = 10_000;
const MAX_COLUMNS = 256;
const MAX_CELLS = 100_000;

function isRelevantXmlFile(name: string): boolean {
  return (
    name === "xl/workbook.xml" ||
    name === "xl/_rels/workbook.xml.rels" ||
    name === "xl/sharedStrings.xml" ||
    /^xl\/worksheets\/[^/]+\.xml$/.test(name)
  );
}

function readXmlFiles(bytes: Uint8Array): Promise<Map<string, string>> {
  return new Promise((resolve, reject) => {
    const files = new Map<string, string>();
    const seenFiles = new Set<string>();
    let activeFiles = 0;
    let xmlFileCount = 0;
    let totalSize = 0;
    let inputComplete = false;
    let settled = false;

    function fail(error: Error) {
      if (settled) return;
      settled = true;
      reject(error);
    }

    function finishIfReady() {
      if (!settled && inputComplete && activeFiles === 0) {
        settled = true;
        resolve(files);
      }
    }

    const unzip = new Unzip((file) => {
      if (!isRelevantXmlFile(file.name)) return;
      if (seenFiles.has(file.name)) {
        fail(new Error("The Excel workbook contains duplicate XML files."));
        return;
      }
      seenFiles.add(file.name);
      xmlFileCount += 1;
      if (xmlFileCount > MAX_XML_FILES) {
        fail(new Error("The Excel workbook contains too many worksheets."));
        return;
      }
      if (file.originalSize !== undefined && file.originalSize > MAX_XML_SIZE) {
        fail(new Error("The Excel workbook expands beyond the supported size."));
        return;
      }

      activeFiles += 1;
      const chunks: Uint8Array[] = [];
      let fileSize = 0;
      file.ondata = (error, chunk, final) => {
        if (settled) return;
        if (error) {
          file.terminate();
          fail(new Error("Could not decompress the Excel workbook."));
          return;
        }

        fileSize += chunk.byteLength;
        totalSize += chunk.byteLength;
        if (fileSize > MAX_XML_SIZE || totalSize > MAX_XML_SIZE) {
          file.terminate();
          fail(new Error("The Excel workbook expands beyond the supported size."));
          return;
        }

        chunks.push(chunk);
        if (final) {
          const output = new Uint8Array(fileSize);
          let offset = 0;
          for (const part of chunks) {
            output.set(part, offset);
            offset += part.byteLength;
          }
          files.set(file.name, strFromU8(output));
          activeFiles -= 1;
          finishIfReady();
        }
      };

      try {
        file.start();
      } catch {
        activeFiles -= 1;
        fail(new Error("The Excel workbook uses an unsupported compression method."));
      }
    });

    try {
      unzip.register(UnzipInflate);
      unzip.register(UnzipPassThrough);
      unzip.push(bytes, true);
      inputComplete = true;
      finishIfReady();
    } catch {
      fail(new Error("Could not read this Excel workbook."));
    }
  });
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(
      /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,
      (match, entity: string) => {
        switch (entity.toLowerCase()) {
          case "amp":
            return "&";
          case "lt":
            return "<";
          case "gt":
            return ">";
          case "quot":
            return '"';
          case "apos":
            return "'";
          default: {
            const codePoint = entity[1].toLowerCase() === "x"
              ? Number.parseInt(entity.slice(2), 16)
              : Number.parseInt(entity.slice(1), 10);
            return Number.isInteger(codePoint) &&
              codePoint >= 0 &&
              codePoint <= 0x10ffff &&
              !(codePoint >= 0xd800 && codePoint <= 0xdfff)
              ? String.fromCodePoint(codePoint)
              : match;
          }
        }
      },
    );
}

function getAttribute(tag: string, name: string): string | undefined {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(
    `(?:^|\\s)${escapedName}=(["'])([\\s\\S]*?)\\1`,
  ).exec(tag);
  return match ? decodeXml(match[2]) : undefined;
}

function getTags(xml: string, name: string): string[] {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const expression = new RegExp(
    `<(?:[\\w.-]+:)?${escapedName}\\b[^>]*?(?:\\/>|>)`,
    "g",
  );
  return Array.from(xml.matchAll(expression), (match) => match[0]);
}

function getTagContents(xml: string, name: string): string[] {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const expression = new RegExp(
    `<(?:[\\w.-]+:)?${escapedName}\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${escapedName}\\s*>`,
    "g",
  );
  return Array.from(xml.matchAll(expression), (match) => match[1]);
}

function getTextNodes(xml: string): string {
  const textNodes = getTagContents(xml, "t");
  return textNodes.map(decodeXml).join("");
}

function normalizeWorkbookTarget(target: string): string {
  const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
  const segments: string[] = [];
  for (const segment of path.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") {
      if (segments.length === 0) {
        throw new Error("The Excel workbook contains an invalid worksheet path.");
      }
      segments.pop();
    } else {
      segments.push(segment);
    }
  }

  const normalized = segments.join("/");
  if (!normalized.startsWith("xl/")) {
    throw new Error("The Excel workbook contains an invalid worksheet path.");
  }
  return normalized;
}

function columnNumber(reference: string): number | null {
  const letters = /^([A-Z]+)/i.exec(reference)?.[1];
  if (!letters) return null;

  let number = 0;
  for (const letter of letters.toUpperCase()) {
    number = number * 26 + letter.charCodeAt(0) - 64;
  }
  return number;
}

function getCellValue(
  tag: string,
  contents: string,
  sharedStrings: readonly string[],
): string {
  const type = getAttribute(tag, "t");
  const value = getTagContents(contents, "v")[0];
  if (type === "inlineStr") return getTextNodes(contents);
  if (value === undefined) return "";

  const decodedValue = decodeXml(value);
  if (type === "s") {
    const index = Number.parseInt(decodedValue, 10);
    const sharedString = sharedStrings[index];
    if (sharedString === undefined) {
      throw new Error("The Excel workbook refers to a missing shared string.");
    }
    return sharedString;
  }
  if (type === "b") return decodedValue === "1" ? "TRUE" : "FALSE";
  return decodedValue;
}

function parseWorksheet(
  xml: string,
  sharedStrings: readonly string[],
): string[][] {
  const rows: string[][] = [];
  let nextRowNumber = 1;
  let cellCount = 0;

  for (const rowMatch of xml.matchAll(
    /<(?:[\w.-]+:)?row\b([^>]*)>([\s\S]*?)<\/(?:[\w.-]+:)?row\s*>/g,
  )) {
    const rowNumber = Number.parseInt(
      getAttribute(rowMatch[1], "r") ?? String(nextRowNumber),
      10,
    );
    if (!Number.isSafeInteger(rowNumber) || rowNumber < 1 || rowNumber > MAX_ROWS) {
      throw new Error(`Excel worksheets are limited to ${MAX_ROWS.toLocaleString()} rows.`);
    }
    nextRowNumber = rowNumber + 1;
    const row = (rows[rowNumber - 1] ??= []);
    let nextColumnNumber = 1;

    const cellExpression =
      /<(?:[\w.-]+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[\w.-]+:)?c\s*>)/g;
    for (const cellMatch of rowMatch[2].matchAll(cellExpression)) {
      cellCount += 1;
      if (cellCount > MAX_CELLS) {
        throw new Error(`Excel worksheets are limited to ${MAX_CELLS.toLocaleString()} cells.`);
      }

      const reference = getAttribute(cellMatch[1], "r");
      const referenceRow = reference
        ? Number.parseInt(/[A-Z]+(\d+)/i.exec(reference)?.[1] ?? "", 10)
        : rowNumber;
      const column = reference
        ? columnNumber(reference)
        : nextColumnNumber;
      if (
        referenceRow !== rowNumber ||
        column === null ||
        column < 1 ||
        column > MAX_COLUMNS
      ) {
        throw new Error(
          `Excel worksheets are limited to ${MAX_COLUMNS} columns and valid cell references.`,
        );
      }
      nextColumnNumber = column + 1;
      row[column - 1] = getCellValue(
        cellMatch[0],
        cellMatch[2] ?? "",
        sharedStrings,
      );
    }
  }

  return rows;
}

export async function readXlsxWorkbook(
  bytes: Uint8Array,
): Promise<SpreadsheetSheet[]> {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_COMPRESSED_SIZE) {
    throw new Error("Choose a non-empty Excel workbook smaller than 50 MB.");
  }

  const xmlFiles = await readXmlFiles(bytes);
  const workbookXml = xmlFiles.get("xl/workbook.xml");
  const relationsXml = xmlFiles.get("xl/_rels/workbook.xml.rels");
  if (!workbookXml || !relationsXml) {
    throw new Error("Could not read this .xlsx workbook. Choose a valid .xlsx file.");
  }

  const relationships = new Map<string, string>();
  let sharedStringsPath: string | null = null;
  for (const relationship of getTags(relationsXml, "Relationship")) {
    const id = getAttribute(relationship, "Id");
    const target = getAttribute(relationship, "Target");
    const type = getAttribute(relationship, "Type");
    if (!id || !target) continue;
    const resolved = normalizeWorkbookTarget(target);
    relationships.set(id, resolved);
    if (type?.endsWith("/sharedStrings")) sharedStringsPath = resolved;
  }

  const sheetTags = getTags(workbookXml, "sheet");
  if (sheetTags.length === 0 || sheetTags.length > MAX_SHEETS) {
    throw new Error(`Excel workbooks must contain between 1 and ${MAX_SHEETS} worksheets.`);
  }

  const sharedStringsXml = sharedStringsPath
    ? xmlFiles.get(sharedStringsPath)
    : xmlFiles.get("xl/sharedStrings.xml");
  const sharedStrings = sharedStringsXml
    ? getTagContents(sharedStringsXml, "si").map(getTextNodes)
    : [];

  return sheetTags.map((sheetTag) => {
    const name = getAttribute(sheetTag, "name");
    const relationshipId = getAttribute(sheetTag, "r:id");
    const sheetPath = relationshipId
      ? relationships.get(relationshipId)
      : undefined;
    const sheetXml = sheetPath ? xmlFiles.get(sheetPath) : undefined;
    if (!name || !sheetXml) {
      throw new Error("Could not read a worksheet in this Excel workbook.");
    }
    const parsedRows = parseWorksheet(sheetXml, sharedStrings);
    const columnCount = parsedRows.reduce(
      (maximum, row) => Math.max(maximum, row.length),
      0,
    );
    return {
      name,
      rows: Array.from({ length: parsedRows.length }, (_, rowIndex) =>
        Array.from(
          { length: columnCount },
          (_, columnIndex) => parsedRows[rowIndex]?.[columnIndex] ?? "",
        ),
      ),
    };
  });
}
