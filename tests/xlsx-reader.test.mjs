import assert from "node:assert/strict";
import test from "node:test";
import { strToU8, zipSync } from "fflate";
import { readXlsxWorkbook } from "../lib/xlsx-reader.ts";

function makeWorkbook({
  sharedStrings = "",
  worksheet = "",
  relationships = `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>`,
} = {}) {
  const files = {
    "xl/workbook.xml": strToU8(
      `<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Data &amp; Notes" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    "xl/_rels/workbook.xml.rels": strToU8(
      `<Relationships>${relationships}</Relationships>`,
    ),
  };
  if (sharedStrings) {
    files["xl/sharedStrings.xml"] = strToU8(sharedStrings);
  }
  if (worksheet) {
    files["xl/worksheets/sheet1.xml"] = strToU8(worksheet);
  }
  return zipSync(files);
}

test("Excel reader resolves shared and inline strings and preserves sparse rows", async () => {
  const workbook = makeWorkbook({
    sharedStrings:
      `<sst><si><t>Hello &amp; world</t></si><si><r><t>Rich </t></r><r><t>text</t></r></si></sst>`,
    worksheet:
      `<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>Local &lt;value&gt;</t></is></c></row><row r="3"><c r="C3" t="s"><v>1</v></c><c r="D3" t="b"><v>1</v></c></row></sheetData></worksheet>`,
    relationships:
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>`,
  });

  assert.deepEqual(await readXlsxWorkbook(workbook), [
    {
      name: "Data & Notes",
      rows: [
        ["Hello & world", "Local <value>", "", ""],
        ["", "", "", ""],
        ["", "", "Rich text", "TRUE"],
      ],
    },
  ]);
});

test("Excel reader rejects unsafe paths, oversized worksheets, and invalid archives", async () => {
  const unsafePath = makeWorkbook({
    worksheet:
      `<worksheet><sheetData><row r="1"><c r="A1"><v>1</v></c></row></sheetData></worksheet>`,
    relationships:
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="../../outside.xml"/>`,
  });
  const oversizedWorksheet = makeWorkbook({
    worksheet:
      `<worksheet><sheetData><row r="10001"><c r="A10001"><v>1</v></c></row></sheetData></worksheet>`,
  });

  await assert.rejects(readXlsxWorkbook(unsafePath), /invalid worksheet path/i);
  await assert.rejects(readXlsxWorkbook(oversizedWorksheet), /limited to/i);
  await assert.rejects(
    readXlsxWorkbook(strToU8("not a ZIP archive")),
    /could not read|valid \.xlsx/i,
  );
});
