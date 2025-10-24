'use client';
import { useSession } from 'next-auth/react';
import { useCallback } from 'react';

export function useApi() {
  const { data: session } = useSession();

  const apiCall = useCallback(async (url, options = {}) => {
    // MockAPI does not require JWT authentication
    // So skip access token validation
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // If response fails, show the error in console
      if (!response.ok) {
        console.error(`API error: ${response.status} ${response.statusText}`);
      }

      return response;
    } catch (error) {
      console.error('API call failed:', error);
      throw error;
    }
  }, []);

  return { apiCall };
}
