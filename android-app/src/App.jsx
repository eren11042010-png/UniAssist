import { useState } from "react";
import BottomNavigation from "./components/BottomNavigation";
import ChatScreen from "./components/ChatScreen";
import TasksScreen from "./components/TasksScreen";
import ActivityScreen from "./components/ActivityScreen";
import SettingsScreen from "./components/SettingsScreen";

const SCREENS = {
  chat: ChatScreen,
  tasks: TasksScreen,
  activity: ActivityScreen,
  settings: SettingsScreen
};

export default function App() {
  const [activeTab, setActiveTab] = useState("chat");
  const ActiveScreen = SCREENS[activeTab];

  return (
    <div className="app-shell">
      <main className="app-content">
        <ActiveScreen />
      </main>
      <BottomNavigation activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
}
