export interface Folder {
  id: string;
  name: string;
}

export interface Entry {
  id: string;
  folderId: string;
  title: string;
  content: string;
  createdAt: string;
}
