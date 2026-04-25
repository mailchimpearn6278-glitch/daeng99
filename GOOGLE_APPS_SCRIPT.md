# Google Apps Script for Dashboard

Langkah-langkah untuk menghubungkan Google Sheet ke Dashboard:

1. Di Google Sheet Anda, klik **Extensions** > **Apps Script**.
2. Hapus semua kode yang ada di editor dan tempelkan kode di bawah ini.
3. Klik **Save** dan beri nama proyek, misalnya "Dashboard Cukai API".
4. Klik **Deploy** > **New Deployment**.
5. Pilih type **Web App**.
6. Atur "Execute as" ke **Me** dan "Who has access" ke **Anyone** (ini diperlukan agar dashboard bisa membaca data).
7. Klik **Deploy** dan salin **Web App URL** yang muncul.
8. Masukkan URL tersebut ke dalam Dashboard aplikasi.

```javascript
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheets()[0]; // Mengambil sheet pertama
  const data = sheet.getDataRange().getValues();
  
  const headers = data[0];
  const rows = data.slice(1);
  
  const json = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
  
  return ContentService.createTextOutput(JSON.stringify(json))
    .setMimeType(ContentService.MimeType.JSON);
}
```
