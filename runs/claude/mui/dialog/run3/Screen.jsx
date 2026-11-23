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

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState('');
  const deletedRef = useRef(false);
  const headingRef = useRef(null);

  const openDialog = (doc) => {
    setPendingDelete(doc);
    setDialogOpen(true);
  };

  const handleCancel = () => {
    setDialogOpen(false);
  };

  const handleConfirm = () => {
    const doc = pendingDelete;
    deletedRef.current = true;
    setDocuments((docs) => docs.filter((d) => d.id !== doc.id));
    setStatus(`${doc.name} deleted.`);
    setDialogOpen(false);
  };

  // The button that opened the dialog no longer exists after a delete,
  // so move focus to the heading instead of letting it fall to <body>.
  const handleExited = () => {
    if (deletedRef.current) {
      deletedRef.current = false;
      headingRef.current?.focus();
    }
  };

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Typography
        component="h1"
        variant="h4"
        gutterBottom
        id="documents-heading"
        tabIndex={-1}
        ref={headingRef}
        sx={{ '&:focus': { outline: 'none' }, '&:focus-visible': { outline: '2px solid', outlineOffset: 2 } }}
      >
        Documents
      </Typography>

      <Box role="status" aria-live="polite" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
        {status}
      </Box>

      <Paper variant="outlined">
        {documents.length === 0 ? (
          <Typography sx={{ p: 2 }} color="text.secondary">
            No documents.
          </Typography>
        ) : (
          <List aria-labelledby="documents-heading">
            {documents.map((doc) => (
              <ListItem
                key={doc.id}
                divider
                secondaryAction={
                  <Button
                    variant="outlined"
                    color="error"
                    aria-label={`Delete ${doc.name}`}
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
            Are you sure you want to delete <strong>{pendingDelete?.name}</strong>? This cannot be undone.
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
