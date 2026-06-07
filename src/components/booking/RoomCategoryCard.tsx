import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PeopleIcon from '@mui/icons-material/People';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { RoomCategory } from '@/api/types';
import { formatCurrency } from '@/utils/currency';
import { exceedsRoomCapacity } from '@/utils/validation';

interface RoomCategoryCardProps {
  category: RoomCategory;
  guestCount: number;
  selected: boolean;
  onSelect: (category: RoomCategory) => void;
}

export function RoomCategoryCard({
  category,
  guestCount,
  selected,
  onSelect,
}: RoomCategoryCardProps) {
  const overCapacity = exceedsRoomCapacity(guestCount, category.max_person);

  return (
    <Card
      variant="outlined"
      sx={{
        borderColor: selected ? 'primary.main' : 'divider',
        borderWidth: selected ? 2 : 1,
        bgcolor: selected ? 'action.selected' : 'background.paper',
        opacity: overCapacity ? 0.6 : 1,
      }}
    >
      <CardActionArea disabled={overCapacity} onClick={() => onSelect(category)}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Box>
              <Typography variant="h6">{category.name}</Typography>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                <PeopleIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  Up to {category.max_person} guests
                </Typography>
              </Stack>
            </Box>
            {selected ? <CheckCircleIcon color="primary" /> : null}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Chip
              size="small"
              label={`${category.available_count} available`}
              color="success"
              variant="outlined"
            />
            {overCapacity ? (
              <Chip
                size="small"
                label="Too small for your group"
                color="error"
                variant="outlined"
              />
            ) : null}
          </Stack>

          <Box sx={{ mt: 2 }}>
            <Typography variant="h5" color="primary.main">
              {formatCurrency(category.base_price)}
              <Typography component="span" variant="body2" color="text.secondary">
                {' '}
                / night
              </Typography>
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
