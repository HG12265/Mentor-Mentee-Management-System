import { useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { hasPermission } from '../config/permissions.config';

export const usePermission = () => {
  const { user } = useAuth();
  const role = user ? user.role : null;

  const can = useCallback(
    (permissionKey) => {
      if (!role) return false;
      return hasPermission(role, permissionKey);
    },
    [role]
  );

  return { can, role };
};
