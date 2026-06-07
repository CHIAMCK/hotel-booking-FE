import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { getRoomAvailability } from '@/api/rooms';
import { parseApiError } from '@/api/errors';
import { RoomAvailabilityPanel } from '@/components/availability/RoomAvailabilityPanel';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { LoadingButton } from '@/components/common/LoadingButton';
import { RoomCategoryCard } from '@/components/booking/RoomCategoryCard';
import type { ResolvedRoom, RoomCategory } from '@/api/types';
import { getRoomsForCategory, SPECIFIC_ROOM_SURCHARGE, type PhysicalRoom } from '@/constants/rooms';
import type { SearchCriteria } from '@/store/bookingStore';
import { formatCurrency } from '@/utils/currency';
import { datesOverlapStay } from '@/utils/dates';
import { resolveAvailableRoom } from '@/utils/roomResolver';
import { exceedsRoomCapacity, guestCapacityError } from '@/utils/validation';

interface SelectRoomStepProps {
  searchCriteria: SearchCriteria;
  categories: RoomCategory[];
  selectedCategory: RoomCategory | null;
  selectedPhysicalRoom: PhysicalRoom | null;
  wantsSpecificRoom: boolean;
  error: string | null;
  onError: (message: string | null) => void;
  onSelectCategory: (category: RoomCategory) => void;
  onSelectPhysicalRoom: (room: PhysicalRoom | null) => void;
  onWantsSpecificRoomChange: (wants: boolean) => void;
  onBack: () => void;
  onComplete: (resolvedRoom: ResolvedRoom) => void;
}

export function SelectRoomStep({
  searchCriteria,
  categories,
  selectedCategory,
  selectedPhysicalRoom,
  wantsSpecificRoom,
  error,
  onError,
  onSelectCategory,
  onSelectPhysicalRoom,
  onWantsSpecificRoomChange,
  onBack,
  onComplete,
}: SelectRoomStepProps) {
  const [isResolving, setIsResolving] = useState(false);

  const categoryRooms = selectedCategory
    ? getRoomsForCategory(selectedCategory.id, selectedCategory.name)
    : [];

  const handleCategorySelect = (category: RoomCategory) => {
    if (exceedsRoomCapacity(searchCriteria.guests, category.max_person)) {
      onError(guestCapacityError(searchCriteria.guests, category.max_person));
      return;
    }

    onSelectCategory(category);
    onError(null);
  };

  const handleSpecificRoomToggle = (checked: boolean) => {
    onWantsSpecificRoomChange(checked);
    onError(null);
  };

  const handlePhysicalRoomSelect = (roomId: number) => {
    const room = categoryRooms.find((candidate) => candidate.id === roomId);
    if (!room) {
      return;
    }

    onSelectPhysicalRoom(selectedPhysicalRoom?.id === room.id ? null : room);
    onError(null);
  };

  const handleContinue = async () => {
    if (!selectedCategory) {
      onError('Please select a room type to continue.');
      return;
    }

    if (exceedsRoomCapacity(searchCriteria.guests, selectedCategory.max_person)) {
      onError(guestCapacityError(searchCriteria.guests, selectedCategory.max_person));
      return;
    }

    if (wantsSpecificRoom && !selectedPhysicalRoom) {
      onError('Please select a room number to continue.');
      return;
    }

    setIsResolving(true);
    onError(null);

    try {
      if (wantsSpecificRoom && selectedPhysicalRoom) {
        const availability = await getRoomAvailability(
          selectedPhysicalRoom.id,
          searchCriteria.checkIn,
          searchCriteria.checkOut,
        );

        if (
          datesOverlapStay(
            availability.unavailable_dates,
            searchCriteria.checkIn,
            searchCriteria.checkOut,
          )
        ) {
          onError(
            `Room ${selectedPhysicalRoom.number} is not available for your selected dates. Pick another room or change your dates.`,
          );
          return;
        }

        onComplete({
          roomId: selectedPhysicalRoom.id,
          roomNumber: selectedPhysicalRoom.number,
          category: selectedCategory,
          isSpecificRoom: true,
          surcharge: SPECIFIC_ROOM_SURCHARGE,
        });
      } else {
        const room = await resolveAvailableRoom(
          selectedCategory,
          searchCriteria.checkIn,
          searchCriteria.checkOut,
        );
        onComplete(room);
      }
    } catch (err) {
      onError(parseApiError(err).message);
    } finally {
      setIsResolving(false);
    }
  };

  const canContinue =
    selectedCategory &&
    !exceedsRoomCapacity(searchCriteria.guests, selectedCategory.max_person) &&
    (!wantsSpecificRoom || selectedPhysicalRoom);

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h5" gutterBottom>
          Select your room
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {searchCriteria.checkIn} → {searchCriteria.checkOut} · {searchCriteria.guests} guest
          {searchCriteria.guests === 1 ? '' : 's'}
        </Typography>

        <ErrorAlert error={error} onClose={() => onError(null)} />

        <Grid container spacing={2}>
          {categories.map((category) => (
            <Grid key={category.id} size={{ xs: 12, md: 6 }}>
              <RoomCategoryCard
                category={category}
                guestCount={searchCriteria.guests}
                selected={selectedCategory?.id === category.id}
                onSelect={handleCategorySelect}
              />
            </Grid>
          ))}
        </Grid>

        {selectedCategory && (
          <Box sx={{ mt: 3 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={wantsSpecificRoom}
                  onChange={(_, checked) => handleSpecificRoomToggle(checked)}
                />
              }
              label={
                <Typography variant="body1">
                  Select a specific room
                  <Typography component="span" variant="body2" color="text.secondary">
                    {' '}
                    (+{formatCurrency(SPECIFIC_ROOM_SURCHARGE)} extra charge)
                  </Typography>
                </Typography>
              }
            />

            {wantsSpecificRoom && categoryRooms.length > 0 && (
              <Box sx={{ mt: 1.5, pl: { xs: 0, sm: 4 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Choose a room number to view its availability calendar.
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {categoryRooms.map((room) => (
                    <Chip
                      key={room.id}
                      label={`Room ${room.number}`}
                      clickable
                      color={selectedPhysicalRoom?.id === room.id ? 'primary' : 'default'}
                      variant={selectedPhysicalRoom?.id === room.id ? 'filled' : 'outlined'}
                      onClick={() => handlePhysicalRoomSelect(room.id)}
                    />
                  ))}
                </Stack>
              </Box>
            )}
          </Box>
        )}

        {wantsSpecificRoom && selectedPhysicalRoom && (
          <RoomAvailabilityPanel
            room={selectedPhysicalRoom}
            initialMonth={searchCriteria.checkIn}
            highlightStay={{
              checkIn: searchCriteria.checkIn,
              checkOut: searchCriteria.checkOut,
            }}
          />
        )}

        <Stack direction="row" justifyContent="space-between" sx={{ mt: 3 }}>
          <LoadingButton startIcon={<ArrowBackIcon />} onClick={onBack}>
            Back
          </LoadingButton>
          <LoadingButton
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            loading={isResolving}
            disabled={!canContinue}
            onClick={handleContinue}
          >
            Continue
          </LoadingButton>
        </Stack>
      </CardContent>
    </Card>
  );
}
