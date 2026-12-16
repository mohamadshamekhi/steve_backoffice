'use client';

import { usePathname } from 'next/navigation';
import { SetStateAction, useCallback, useState } from 'react';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import { DateObject } from 'react-multi-date-picker';

const PREFIX = 'list-state:';

function readRaw(storageKey: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
        return window.sessionStorage.getItem(storageKey);
    } catch {
        return null;
    }
}

function writeRaw(storageKey: string, value: string) {
    try {
        window.sessionStorage.setItem(storageKey, value);
    } catch {
        // storage full or blocked: the filter just won't survive navigation
    }
}

/**
 * Drop-in `useState` for list filters and pagination: the value survives leaving the
 * page (e.g. opening a detail page) and coming back, for the lifetime of the tab.
 * State is keyed by the page's path, so each list keeps its own filters.
 */
export function usePersistedState<T>(key: string, initial: T) {
    const pathname = usePathname();
    const storageKey = `${PREFIX}${pathname}:${key}`;
    const [value, setValue] = useState<T>(() => {
        const raw = readRaw(storageKey);
        if (raw === null) return initial;
        try {
            return JSON.parse(raw) as T;
        } catch {
            return initial;
        }
    });

    const set = useCallback(
        (next: SetStateAction<T>) => {
            setValue((prev) => {
                const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
                writeRaw(storageKey, JSON.stringify(v));
                return v;
            });
        },
        [storageKey]
    );

    return [value, set] as const;
}

/** Same as `usePersistedState` for a Persian date-picker value (stored as epoch ms). */
export function usePersistedDate(key: string) {
    const pathname = usePathname();
    const storageKey = `${PREFIX}${pathname}:${key}`;
    const [value, setValue] = useState<DateObject | null>(() => {
        const raw = readRaw(storageKey);
        const ms = raw === null ? NaN : Number(raw);
        return Number.isFinite(ms) ? new DateObject({ date: ms, calendar: persian, locale: persian_fa }) : null;
    });

    const set = useCallback(
        (next: DateObject | null) => {
            setValue(next);
            writeRaw(storageKey, next ? String(next.toDate().getTime()) : '');
        },
        [storageKey]
    );

    return [value, set] as const;
}
