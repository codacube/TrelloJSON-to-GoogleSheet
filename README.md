# TrelloJSON-to-GoogleSheet

Just a simple, nothing fancy, get the job done script that copies an exported Trello (json) file into a Google Sheet. If you find it useful say hi! Please let me know if you have questions.

## Overview

This script imports cards (that aren't closed) from a Trello board (json export). I needed the following data:

- Lists
- Cards belonging to the Lists
  - Description
  - Due Date
  - Attachments (a link to the attachment)
  - Labels

This data is imported into the current Sheet that is running the AppScript. Each List becomes it's own sheet, and each Card in the List becomes a row in the sheet. ie. if you have a List called Holiday Ideas with 2 Cards, this script will create a sheet called Holiday Ideas with 2 rows (and one header row).

After it has imported the data into the current Sheet it'll prompt for a new Sheet name. Once you've provided a name, it will then copy all the imported data into a new Sheet and set the current sheet back to blank. I did it this way to avoid a whole lot of sheets being created whilst debugging. It also means you can import multiple json files from one source of truth and not have to copy the code everywhere. Feel free to change it to make it work for you.

## Steps - How to Use

1. Export your trello board into a json file
1. Upload your json file into Google Drive
1. Copy the file id of the uploaded file, ie. https://drive.google.com/file/d/<file_id_is_here!>/view
1. Create a new Sheet (call it TrelloJSON-to-GoogleSheet ?! - if you have multiple files, then you can keep this file , therefore do this step once)
1. Extensions > Apps Script > and paste the code in
1. Run importTrelloFromDrive()
1. Go back to the Sheet tab, and past the file id (just the id, not the entire url)
1. The script will generate the sheets inside the Sheet doc, once it's finished it'll prompt for a new Sheet name
1. The generated sheets will be copied to the new Sheet with the name you gave it in previous step (and it'll delete the generated sheet)

### TODO

- Have a sheet called debug, all console log info is added to it (each item on a new row)
- Button on the 'Start' sheet instead of having the run the AppScript
- Import multiple json files in one go. Maybe have a table on the Start sheet to process file_ids and new Sheet names
- Could create a new Sheet instead of importing into current and copying over (but useful for debugging)
