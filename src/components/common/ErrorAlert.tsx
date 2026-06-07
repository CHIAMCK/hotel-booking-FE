import Alert from '@mui/material/Alert';
import Collapse from '@mui/material/Collapse';

interface ErrorAlertProps {
  error: string | null;
  onClose?: () => void;
}

export function ErrorAlert({ error, onClose }: ErrorAlertProps) {
  return (
    <Collapse in={Boolean(error)}>
      {error ? (
        <Alert severity="error" onClose={onClose} sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
    </Collapse>
  );
}
