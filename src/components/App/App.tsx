import { useCallback, useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';

import { createNote, deleteNote, fetchNotes } from '../../services/noteService';
import type { CreateNoteParams } from '../../services/noteService';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import SearchBox from '../SearchBox/SearchBox';

import css from './App.module.css';

export default function App() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const notesQuery = useQuery({
    queryKey: ['notes', page, search],
    queryFn: () => fetchNotes({ page, search }),
    placeholderData: keepPreviousData,
  });

  function refreshNotes() {
    return queryClient.invalidateQueries({ queryKey: ['notes'] });
  }

  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: refreshNotes,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: refreshNotes,
  });

  const updateSearch = useDebouncedCallback((value: string) => {
    setSearch(value.trim());
    setPage(1);
  }, 400);

  function handleSearchChange(value: string) {
    setSearchInput(value);
    updateSearch(value);
  }

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  async function handleCreate(values: CreateNoteParams) {
    await createMutation.mutateAsync(values);
    closeModal();
  }

  const notes = notesQuery.data?.notes ?? [];
  const totalPages = notesQuery.data?.totalPages ?? 0;
  const lastAvailablePage = Math.max(1, totalPages);

  useEffect(() => {
    if (notesQuery.data && page > lastAvailablePage) {
      setPage(lastAvailablePage);
    }
  }, [notesQuery.data, page, lastAvailablePage]);

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={searchInput} onChange={handleSearchChange} />

        {totalPages > 1 && page <= totalPages && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}

        <button
          className={css.button}
          type="button"
          onClick={() => setIsModalOpen(true)}
        >
          Create note +
        </button>
      </header>

      {notesQuery.isPending && <p role="status">Loading notes…</p>}
      {notesQuery.isError && <p role="alert">Unable to load notes.</p>}
      {deleteMutation.isError && <p role="alert">Unable to delete the note.</p>}

      {notesQuery.isSuccess && notes.length === 0 && page <= lastAvailablePage && (
        <p>No notes found.</p>
      )}

      {notes.length > 0 && (
        <NoteList
          notes={notes}
          onDelete={(id) => deleteMutation.mutate(id)}
          isDeleting={deleteMutation.isPending}
        />
      )}

      {isModalOpen && (
        <Modal onClose={closeModal} label="Create note">
          <NoteForm onSubmit={handleCreate} onCancel={closeModal} />
        </Modal>
      )}
    </div>
  );
}