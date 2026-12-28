import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function exportBackupFile(backup) {
  const file = new File(Paths.cache, 'finplan-backup.json');
  if (file.exists) {
    file.delete();
  }
  file.create();
  await file.write(JSON.stringify(backup, null, 2));
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Export FinPlan backup',
  });
}

export async function pickBackupFile() {
  const result = await DocumentPicker.getDocumentAsync({
    copyToCacheDirectory: true,
    type: 'application/json',
  });
  if (result.canceled) return null;

  const file = new File(result.assets[0].uri);
  const contents = await file.text();
  return JSON.parse(contents);
}
