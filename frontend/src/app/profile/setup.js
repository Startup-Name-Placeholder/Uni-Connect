import { useRouter } from 'expo-router';
import ProfileForm from '../../components/ProfileForm';

export default function ProfileSetupScreen() {
  const router = useRouter();

  return (
    <ProfileForm
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      step="Step 2 of 2"
      title="Set up your profile."
      withSetup
    />
  );
}
