import { createNativeStackNavigator } from "@react-navigation/native-stack";
import BottomTabs from "./BottomTabs";
import LanguageScreen from "@/screens/LanguageScreen";
import { useLanguage } from "@/LanguageContext";
import { useTheme } from "@/App/ThemeContext";

const Stack = createNativeStackNavigator();

export default function RootStack() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.text,
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTitleStyle: {
          color: colors.text,
        },
      }}
    >
      <Stack.Screen
        name="Main"
        component={BottomTabs}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Language"
        component={LanguageScreen}
        options={{
          title: t.language || "Language",
        }}
      />
    </Stack.Navigator>
  );
}