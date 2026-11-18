import { useRef, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material';

const INITIAL_DOCUMENTS = [
  { id: 1, name: 'Quarterly Report.pdf' },
  { id: 2, name: 'Project Proposal.docx' },
  { id: 3, name: 'Meeting Notes.txt' },
];

const styles = {
  page: { py: 6 },
  paper: { p: 3 },
  heading: { mb: 2, '&:focus': { outline: 'none' } },
  listItem: {
    borderBottom: 1,
    borderColor: 'divider',
    '&:last-of-type': { borderBottom: 0 },
  },
  empty: { py: 2, color: 'text.secondary' },
  visuallyHidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    p: 0,
    m: '-1px',
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
};

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const headingRef = useRef(null);
  const deleteButtonRefs = useRef(new Map());
  const focusAfterCloseRef = useRef(null);

  const openDialog = (doc) => {
    setPendingDelete(doc);
    setDialogOpen(true);
  };

  const handleCancel = () => {
    focusAfterCloseRef.current = null;
    setDialogOpen(false);
  };

  const handleConfirm = () => {
    const index = documents.findIndex((d) => d.id === pendingDelete.id);
    const remaining = documents.filter((d) => d.id !== pendingDelete.id);
    // Move focus to the next document (or previous, or the heading) since
    // the button that opened the dialog is about to be removed.
    const next = remaining[index] ?? remaining[index - 1] ?? null;
    focusAfterCloseRef.current = next ? next.id : 'heading';

    setDocuments(remaining);
    setAnnouncement(`${pendingDelete.name} deleted.`);
    setDialogOpen(false);
  };

  const handleExited = () => {
    const target = focusAfterCloseRef.current;
    if (target === 'heading') {
      headingRef.current?.focus();
    } else if (target != null) {
      deleteButtonRefs.current.get(target)?.focus();
    }
    focusAfterCloseRef.current = null;
    setPendingDelete(null);
  };

  return (
    <Container component="main" maxWidth="sm" sx={styles.page}>
      <Paper sx={styles.paper}>
        <Typography
          component="h1"
          variant="h5"
          sx={styles.heading}
          ref={headingRef}
          tabIndex={-1}
        >
          Documents
        </Typography>

        {documents.length === 0 ? (
          <Typography sx={styles.empty}>No documents.</Typography>
        ) : (
          <List aria-label="Documents">
            {documents.map((doc) => (
              <ListItem
                key={doc.id}
                sx={styles.listItem}
                secondaryAction={
                  <Button
                    color="error"
                    variant="outlined"
                    aria-label={`Delete ${doc.name}`}
                    ref={(el) => {
                      if (el) deleteButtonRefs.current.set(doc.id, el);
                      else deleteButtonRefs.current.delete(doc.id);
                    }}
                    onClick={() => openDialog(doc)}
                  >
                    Delete
                  </Button>
                }
              >
                <ListItemText primary={doc.name} />
              </ListItem>
            ))}
          </List>
        )}

        <Box role="status" aria-live="polite" sx={styles.visuallyHidden}>
          {announcement}
        </Box>
      </Paper>

      <Dialog
        open={dialogOpen}
        onClose={handleCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        TransitionProps={{ onExited: handleExited }}
      >
        <DialogTitle id="delete-dialog-title">Delete document?</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete <strong>{pendingDelete?.name}</strong>?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} autoFocus>
            Cancel
          </Button>
          <Button onClick={handleConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
