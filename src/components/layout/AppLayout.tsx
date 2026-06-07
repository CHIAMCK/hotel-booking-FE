import HomeIcon from '@mui/icons-material/Home';
import ListAltIcon from '@mui/icons-material/ListAlt';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export type AppView = 'book' | 'bookings';

const DRAWER_WIDTH = 240;

interface AppLayoutProps {
  children: ReactNode;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
}

const NAV_ITEMS: { view: AppView; label: string; icon: typeof SearchIcon }[] = [
  { view: 'book', label: 'Make booking', icon: SearchIcon },
  { view: 'bookings', label: 'Bookings', icon: ListAltIcon },
];

export function AppLayout({ children, activeView, onViewChange }: AppLayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        <Toolbar
          sx={{
            bgcolor: 'primary.main',
            color: 'common.white',
            minHeight: { xs: 64 },
          }}
        >
          <HomeIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" component="div" noWrap>
            CCK Hotel
          </Typography>
        </Toolbar>
        <List component="nav" sx={{ px: 1, py: 2 }}>
          {NAV_ITEMS.map(({ view, label, icon: Icon }) => (
            <ListItem key={view} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={activeView === view}
                onClick={() => onViewChange(view)}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'common.white',
                    '&:hover': { bgcolor: 'primary.dark' },
                    '& .MuiListItemIcon-root': { color: 'common.white' },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: activeView === view ? 'inherit' : 'primary.main',
                  }}
                >
                  <Icon />
                </ListItemIcon>
                <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
        }}
      >
        <Container
          maxWidth={activeView === 'bookings' ? 'lg' : 'md'}
          sx={{ py: { xs: 3, md: 5 } }}
        >
          {children}
        </Container>
      </Box>
    </Box>
  );
}
