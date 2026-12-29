import { useNavigate } from 'react-router';
import { useAction } from '../input/useAction';

export function useBack(): void {
  const navigate = useNavigate();
  useAction((action) => {
    if (action === 'back') void navigate(-1);
  });
}
