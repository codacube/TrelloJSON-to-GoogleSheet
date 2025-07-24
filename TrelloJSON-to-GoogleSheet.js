/*
TODO
- Have a sheet called debug, all console log info is added to it (each item on a new row)
*/

function importTrelloDataFromDrive() {
  // Replace with your JSON file ID
  // const fileId = '1eXib18ylV7u-dp_TFVdirgDUd48RPLFM';
  const fileId = Browser.inputBox(
    "Enter the Google Drive file ID of the JSON file:"
  );
  const instructionsSheetName = "Start";

  // Get the file from Google Drive
  const file = DriveApp.getFileById(fileId);
  const jsonData = file.getBlob().getDataAsString();

  // Parse the JSON data
  const data = JSON.parse(jsonData);

  // Get the active spreadsheet
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();

  deleteAllSheetsExcept(spreadsheet, instructionsSheetName);

  let listCount = 0;
  let listsSkippedCount = 0;
  let cardCount = 0;
  let cardsSkippedCount = 0;

  // Create a sheet for each list
  data.lists.forEach((list) => {
    if (list.closed) {
      console.log(`List: ${list.id}, "${list.name}" isClosed, skipping`);
      listsSkippedCount++;
    } else {
      const sheet = spreadsheet.insertSheet(list.name);
      listCount++;

      // Set headers
      sheet.appendRow([
        "Card Name",
        "Description",
        "Due Date",
        "Attachments",
        "Labels",
        "Debug Notes",
      ]);

      // Find cards in the current list
      const cards = data.cards.filter((card) => card.idList === list.id);

      // Populate the sheet with card data
      cards.forEach((card) => {
        if (card.closed) {
          console.log(`Card: ${card.id}, "${card.name}" isClosed, skipping`);
          cardsSkippedCount++;
        } else {
          var debugNotes = `CardID: ${card.id}\n`;

          if (
            card.idChecklists &&
            Array.isArray(card.idChecklists) &&
            card.idChecklists.length > 0
          ) {
            debugNotes += `  - idChecklists: ${card.idChecklists}\n`;
          }

          const labels = card.labels.map((label) => label.name).join(", ");
          const attachments = card.attachments
            .map((attachment) => attachment.url)
            .join("\r\n");
          sheet.appendRow([
            card.name,
            card.desc,
            card.due || "No Due Date",
            attachments,
            labels,
            debugNotes,
          ]);

          cardCount++;
        }
      });
    }
  });

  // If the Trello file has cards that aren't all closed, then copy the data to a new spreadsheet
  if (listCount > 0) {
    const newSpreadsheetName = Browser.inputBox("Enter the new sheet name:");
    copyToNewSpreadsheet(
      spreadsheet,
      newSpreadsheetName,
      instructionsSheetName
    );

    // Clear our 'template' sheet out
    deleteAllSheetsExcept(spreadsheet, instructionsSheetName);
  }

  console.info(`Counts:
  Lists 
    - added   ${listCount}
    - skipped ${listsSkippedCount}
  Cards 
    - added   ${cardCount}
    - skipped ${cardsSkippedCount}
  `);
}

/**
 * @param {Spreadsheet} origSpreadsheet - The spreadsheet object to work with.
 * @param {string} newSpreadsheetName - Use this name when creating the new spreadsheet
 * @param {Array<string>} skipSheetNames - Don't copy these sheet names to the new spreadsheet
 * @return {void}
 */
function copyToNewSpreadsheet(
  origSpreadsheet,
  newSpreadsheetName,
  skipSheetNames
) {
  if (!origSpreadsheet) {
    console.error("Missing origSpreadsheet");
    return;
  }

  // Be flexible with skipSheetNames, could be a string, an array, or nada!
  var shouldSkipSheet = function (sheetName) {
    if (typeof skipSheetNames === "undefined") {
      return false; // Don't skip any sheets if skipSheets is undefined
    } else if (typeof skipSheetNames === "string") {
      return sheetName == skipSheetNames; // Skip if the sheet names are the same
    } else if (Array.isArray(skipSheetNames)) {
      return skipSheetNames.includes(sheetName); // Skip if the sheet name is in the array
    }
    return false; // Default case, do not skip
  };

  let spreadsheetName = newSpreadsheetName
    ? newSpreadsheetName
    : `Copy of ${origSpreadsheet.getName()}`;

  // Create a new spreadsheet
  var newSpreadsheet = SpreadsheetApp.create(spreadsheetName);

  // Get all sheets from the original spreadsheet
  var sheets = origSpreadsheet.getSheets();

  // Copy each sheet to the new spreadsheet
  sheets.forEach(function (sheet) {
    const sheetName = sheet.getName();

    // Don't copy sheets that we should be skipping
    if (!shouldSkipSheet(sheetName)) {
      var newSheet = sheet.copyTo(newSpreadsheet);
      newSheet.setName(sheet.getName()); // Keep the same name for the copied sheet
    }
  });

  // TODO: Check how many sheets there are? try/catch?
  // Delete the default "Sheet1"
  const delDefaultSheet = newSpreadsheet.getSheetByName("Sheet1");
  if (delDefaultSheet) {
    newSpreadsheet.deleteSheet(delDefaultSheet);
  }

  Logger.log("New spreadsheet created: " + newSpreadsheet.getUrl());
}

/**
 * @param {Spreadsheet} spreadsheet - The spreadsheet object to work with.
 * @param {string} keepSheetName - Deletes all sheets except this one
 *
 * @return {void}
 */
function deleteAllSheetsExcept(spreadsheet, keepSheetName) {
  const sheets = spreadsheet.getSheets();
  sheets.forEach((sheet) => {
    // Note: need at least one sheet, can't delete them all
    // TODO: Check how many sheets there are? try/catch?

    const sheetName = sheet.getName();

    // TODO: Pass in exceptions array, not just a string
    if (sheetName !== keepSheetName) {
      spreadsheet.deleteSheet(sheet);
    }
  });
}
