import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useState } from 'react';
import { BookingsList } from '@/components/bookings/BookingsList';
import { BookingFlow } from '@/components/booking/BookingFlow';
import { AppLayout, type AppView } from '@/components/layout/AppLayout';
import { theme } from '@/theme';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('book');

  return (
    <ThemeProvider theme={theme}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CssBaseline />
        <AppLayout activeView={activeView} onViewChange={setActiveView}>
          {activeView === 'book' ? <BookingFlow /> : <BookingsList />}
        </AppLayout>
      </LocalizationProvider>
    </ThemeProvider>
  );
}
