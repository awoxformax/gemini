import { NavigationContainer } from '@react-navigation/native';
import RootStack from "@/App/navigation/RootStack";
import { useFonts, Inter_500Medium } from '@expo-google-fonts/inter';
import { ThemeProvider } from "@/App/ThemeContext";
import { LanguageProvider } from "@/LanguageContext";

function AppContent() {
  return (
    <NavigationContainer>
      <RootStack />
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_500Medium,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}