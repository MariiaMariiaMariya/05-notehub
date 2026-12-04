import axios from 'axios';

import type { Note, NoteTag } from '../types/note';

interface FetchNotesParams {
  page: number;
  search: string;
}

interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

export interface CreateNoteParams {
  title: string;
  content: string;
  tag: NoteTag;
}

const noteApi = axios.create({
  baseURL: 'https://notehub-public.goit.study/api',
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_NOTEHUB_TOKEN}`,
  },
});

export async function fetchNotes({
  page,
  search,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const { data } = await noteApi.get<FetchNotesResponse>('/notes', {
    params: {
      page,
      perPage: 12,
      search: search || undefined,
    },
  });

  return data;
}

export async function createNote(note: CreateNoteParams): Promise<Note> {
  const { data } = await noteApi.post<Note>('/notes', note);

  return data;
}

export async function deleteNote(id: Note['id']): Promise<Note> {
  const { data } = await noteApi.delete<Note>(`/notes/${encodeURIComponent(id)}`);

  return data;
}