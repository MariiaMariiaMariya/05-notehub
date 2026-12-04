import { ErrorMessage, Field, Form, Formik } from 'formik';
import * as Yup from 'yup';

import type { CreateNoteParams } from '../../services/noteService';
import { NOTE_TAGS } from '../../types/note';
import type { NoteTag } from '../../types/note';

import css from './NoteForm.module.css';

interface NoteFormProps {
  onSubmit: (values: CreateNoteParams) => Promise<void>;
  onCancel: () => void;
}

const initialValues: CreateNoteParams = {
  title: '',
  content: '',
  tag: 'Todo',
};

const validationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, 'Use at least 3 characters.')
    .max(50, 'Use no more than 50 characters.')
    .required('Title is required.'),
  content: Yup.string().max(500, 'Use no more than 500 characters.'),
  tag: Yup.mixed<NoteTag>()
    .oneOf(NOTE_TAGS, 'Select a valid tag.')
    .required('Tag is required.'),
});

export default function NoteForm({ onSubmit, onCancel }: NoteFormProps) {
  return (
    <Formik<CreateNoteParams>
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={async (values, { setStatus }) => {
        setStatus(undefined);

        try {
          await onSubmit({ ...values, title: values.title.trim() });
        } catch {
          setStatus('Unable to create the note. Please try again.');
        }
      }}
    >
      {({ isSubmitting, status }) => (
        <Form className={css.form}>
          <div className={css.formGroup}>
            <label htmlFor="title">Title</label>
            <Field id="title" name="title" type="text" className={css.input} />
            <ErrorMessage name="title" component="span" className={css.error} />
          </div>

          <div className={css.formGroup}>
            <label htmlFor="content">Content</label>
            <Field
              as="textarea"
              id="content"
              name="content"
              rows={8}
              className={css.textarea}
            />
            <ErrorMessage
              name="content"
              component="span"
              className={css.error}
            />
          </div>

          <div className={css.formGroup}>
            <label htmlFor="tag">Tag</label>
            <Field as="select" id="tag" name="tag" className={css.select}>
              {NOTE_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </Field>
            <ErrorMessage name="tag" component="span" className={css.error} />
          </div>

          {typeof status === 'string' && (
            <div className={css.error} role="alert">
              {status}
            </div>
          )}

          <div className={css.actions}>
            <button
              type="button"
              className={css.cancelButton}
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={css.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating…' : 'Create note'}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}