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

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [pendingDoc, setPendingDoc] = useState(null);
  const [open, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const headingRef = useRef(null);
  const deleteButtonRefs = useRef({});
  const focusTargetRef = useRef(null);

  const openDialog = (doc) => {
    setPendingDoc(doc);
    focusTargetRef.current = () => deleteButtonRefs.current[doc.id];
    setOpen(true);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const handleConfirm = () => {
    if (!pendingDoc) return;
    const index = documents.findIndex((d) => d.id === pendingDoc.id);
    const remaining = documents.filter((d) => d.id !== pendingDoc.id);
    // Move focus to the next document's Delete button, else the previous one,
    // else the page heading, since the trigger button is about to disappear.
    const neighbor = remaining[index] ?? remaining[index - 1];
    focusTargetRef.current = neighbor
      ? () => deleteButtonRefs.current[neighbor.id]
      : () => headingRef.current;

    setDocuments(remaining);
    setAnnouncement(`${pendingDoc.name} deleted.`);
    setOpen(false);
  };

  const handleExited = () => {
    const target = focusTargetRef.current?.();
    target?.focus();
    focusTargetRef.current = null;
    setPendingDoc(null);
  };

  return (
    <Container maxWidth="sm" component="main" sx={{ py: 6 }}>
      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        tabIndex={-1}
        ref={headingRef}
        sx={{ outline: 'none' }}
      >
        Documents
      </Typography>

      <Paper variant="outlined">
        {documents.length === 0 ? (
          <Typography sx={{ p: 3 }} color="text.secondary">
            No documents.
          </Typography>
        ) : (
          <List aria-label="Documents">
            {documents.map((doc, i) => (
              <ListItem
                key={doc.id}
                divider={i < documents.length - 1}
                secondaryAction={
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => openDialog(doc)}
                    ref={(el) => {
                      if (el) deleteButtonRefs.current[doc.id] = el;
                      else delete deleteButtonRefs.current[doc.id];
                    }}
                    aria-label={`Delete ${doc.name}`}
                  >
                    Delete
                  </Button>
                }
                sx={{ pr: 14 }}
              >
                <ListItemText primary={doc.name} />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      <Box role="status" aria-live="polite" sx={visuallyHidden}>
        {announcement}
      </Box>

      <Dialog
        open={open}
        onClose={handleCancel}
        disableRestoreFocus
        TransitionProps={{ onExited: handleExited }}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">Delete document?</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete{' '}
            <Box component="strong" sx={{ color: 'text.primary' }}>
              {pendingDoc?.name}
            </Box>
            ? This action cannot be undone.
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
