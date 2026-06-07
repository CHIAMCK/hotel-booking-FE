import { useState } from 'react';
import type { Booking, ResolvedRoom, RoomCategory } from '@/api/types';
import { BookingStepper } from '@/components/layout/BookingStepper';
import { BookingSuccess } from '@/components/booking/BookingSuccess';
import { ConfirmBookingStep } from '@/components/booking/ConfirmBookingStep';
import { SearchStep } from '@/components/booking/SearchStep';
import { SelectRoomStep } from '@/components/booking/SelectRoomStep';
import type { PhysicalRoom } from '@/constants/rooms';
import type { BookingStep, SearchCriteria } from '@/store/bookingStore';

export function BookingFlow() {
  const [step, setStep] = useState<BookingStep>('search');
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria | null>(null);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<RoomCategory | null>(null);
  const [selectedPhysicalRoom, setSelectedPhysicalRoom] = useState<PhysicalRoom | null>(null);
  const [wantsSpecificRoom, setWantsSpecificRoom] = useState(false);
  const [resolvedRoom, setResolvedRoom] = useState<ResolvedRoom | null>(null);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetFlow = () => {
    setStep('search');
    setSearchCriteria(null);
    setCategories([]);
    setSelectedCategory(null);
    setSelectedPhysicalRoom(null);
    setWantsSpecificRoom(false);
    setResolvedRoom(null);
    setCompletedBooking(null);
    setError(null);
  };

  const goBack = () => {
    if (step === 'select-room') {
      setStep('search');
      setCategories([]);
      setSelectedCategory(null);
      setSelectedPhysicalRoom(null);
      setWantsSpecificRoom(false);
      setResolvedRoom(null);
      setError(null);
      return;
    }
    if (step === 'confirm') {
      setStep('select-room');
      setSelectedCategory(null);
      setSelectedPhysicalRoom(null);
      setWantsSpecificRoom(false);
      setResolvedRoom(null);
      setError(null);
    }
  };

  const handleSelectCategory = (category: RoomCategory) => {
    setSelectedCategory(category);
    setSelectedPhysicalRoom(null);
    setWantsSpecificRoom(false);
    setResolvedRoom(null);
  };

  const handleWantsSpecificRoomChange = (wants: boolean) => {
    setWantsSpecificRoom(wants);
    if (!wants) {
      setSelectedPhysicalRoom(null);
    }
  };

  return (
    <>
      <BookingStepper activeStep={step} />
      {step === 'search' && (
        <SearchStep
          searchCriteria={searchCriteria}
          error={error}
          onError={setError}
          onComplete={(criteria, nextCategories) => {
            setSearchCriteria(criteria);
            setCategories(nextCategories);
            setStep('select-room');
            setError(null);
          }}
        />
      )}
      {step === 'select-room' && searchCriteria && (
        <SelectRoomStep
          searchCriteria={searchCriteria}
          categories={categories}
          selectedCategory={selectedCategory}
          selectedPhysicalRoom={selectedPhysicalRoom}
          wantsSpecificRoom={wantsSpecificRoom}
          error={error}
          onError={setError}
          onSelectCategory={handleSelectCategory}
          onSelectPhysicalRoom={setSelectedPhysicalRoom}
          onWantsSpecificRoomChange={handleWantsSpecificRoomChange}
          onBack={goBack}
          onComplete={(room) => {
            setResolvedRoom(room);
            setStep('confirm');
            setError(null);
          }}
        />
      )}
      {step === 'confirm' && searchCriteria && resolvedRoom && (
        <ConfirmBookingStep
          searchCriteria={searchCriteria}
          resolvedRoom={resolvedRoom}
          error={error}
          onError={setError}
          onBack={goBack}
          onComplete={(booking) => {
            setCompletedBooking(booking);
            setStep('success');
            setError(null);
          }}
        />
      )}
      {step === 'success' && completedBooking && (
        <BookingSuccess
          booking={completedBooking}
          resolvedRoom={resolvedRoom}
          onReset={resetFlow}
        />
      )}
    </>
  );
}
