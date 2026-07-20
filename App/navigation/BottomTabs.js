import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from '@expo/vector-icons/Ionicons';
import { HomeScreen, HistoryScreen, SettingsScreen } from "@/screens";
import { useTheme } from "@/App/ThemeContext";
import { useLanguage } from "@/LanguageContext";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const colors = theme.colors;

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTintColor: colors.text,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          height: 65,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        sceneStyle: {
          backgroundColor: colors.background,
        },
      }}>
          <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
          title: t.home,
          tabBarLabel: t.home,
          tabBarIcon: ({ color, size }) => (
          <Ionicons name="home" size={size} color={color} />
    ),
  }}
/>

      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          title : t.history,
          tabBarLabel: t.history,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: t.settings,
          tabBarLabel: t.settings,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}