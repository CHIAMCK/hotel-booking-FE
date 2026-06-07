import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Paper from '@mui/material/Paper';
import type { BookingStep } from '@/store/bookingStore';

const STEPS: { key: BookingStep; label: string }[] = [
  { key: 'search', label: 'Search' },
  { key: 'select-room', label: 'Select Room' },
  { key: 'confirm', label: 'Confirm Booking' },
];

function stepIndex(step: BookingStep): number {
  if (step === 'success') return STEPS.length;
  return STEPS.findIndex((item) => item.key === step);
}

interface BookingStepperProps {
  activeStep: BookingStep;
}

export function BookingStepper({ activeStep }: BookingStepperProps) {
  if (activeStep === 'success') return null;

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
      <Stepper activeStep={stepIndex(activeStep)} alternativeLabel>
        {STEPS.map((step) => (
          <Step key={step.key}>
            <StepLabel>{step.label}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </Paper>
  );
}
