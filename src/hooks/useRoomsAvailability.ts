import type { Dayjs } from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getRoomAvailability } from '@/api/rooms';
import { parseApiError } from '@/api/errors';
import { monthAvailabilityRange } from '@/utils/dates';

const POLL_INTERVAL_MS = 15_000;

export type RoomAvailabilityMap = Record<number, string[]>;

interface UseRoomsAvailabilityResult {
  availability: RoomAvailabilityMap;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  isRefreshing: boolean;
  refresh: () => void;
}

export function useRoomsAvailability(
  month: Dayjs,
  roomIds: number[],
): UseRoomsAvailabilityResult {
  const [availability, setAvailability] = useState<RoomAvailabilityMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isMounted = useRef(true);

  const { from, to } = useMemo(() => monthAvailabilityRange(month), [month]);
  const roomIdsKey = roomIds.join(',');

  const fetchAll = useCallback(
    async (options?: { silent?: boolean; initial?: boolean }) => {
      const { silent = false, initial = false } = options ?? {};

      if (roomIds.length === 0) {
        setAvailability({});
        setLoading(false);
        return;
      }

      if (initial) {
        setLoading(true);
      } else if (!silent) {
        setIsRefreshing(true);
      }

      try {
        const results = await Promise.all(
          roomIds.map(async (roomId) => {
            const data = await getRoomAvailability(roomId, from, to);
            return { roomId, dates: data.unavailable_dates };
          }),
        );

        if (!isMounted.current) {
          return;
        }

        const map: RoomAvailabilityMap = {};
        for (const result of results) {
          map[result.roomId] = result.dates;
        }

        setAvailability(map);
        setError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (!isMounted.current) {
          return;
        }
        setError(parseApiError(err).message);
      } finally {
        if (!isMounted.current) {
          return;
        }
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    // roomIdsKey stabilizes the callback when the room list changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [from, to, roomIdsKey],
  );

  useEffect(() => {
    isMounted.current = true;
    void fetchAll({ initial: true });

    return () => {
      isMounted.current = false;
    };
  }, [fetchAll]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void fetchAll({ silent: true });
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [fetchAll]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchAll({ silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [fetchAll]);

  const refresh = useCallback(() => {
    void fetchAll();
  }, [fetchAll]);

  return {
    availability,
    loading,
    error,
    lastUpdated,
    isRefreshing,
    refresh,
  };
}
