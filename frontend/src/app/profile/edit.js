import { useRouter } from 'expo-router';
import ProfileForm from '../../components/ProfileForm';

export default function ProfileEditScreen() {
  const router = useRouter();

  return (
    <ProfileForm
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      title="Edit your profile."
    />
  );
}
