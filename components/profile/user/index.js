import React, { useState } from "react";
import {
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useLogout from "../../../common/hooks/useLogout";
import { useRouter } from "expo-router";
import Icon from "react-native-vector-icons/MaterialIcons";

const UserProfile = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const handleLogout = useLogout();
  const router = useRouter();
  const confirmLogout = () => {
    setModalVisible(false);
    handleLogout();
  };

  const cancelLogout = () => {
    setModalVisible(false);
  };

  const ProfileButton = ({ title, route, onPress }) => (
    <TouchableOpacity
      style={styles.profileButton}
      onPress={onPress || (() => router.push(`/profile/${route}`))}
    >
      <Text style={styles.buttonText}>{title}</Text>
      <Icon name="chevron-right" size={24} color="#000" />
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, marginHorizontal: 16 }}>
      <ProfileButton title="Edit Profile" route="edit-profile" />
      <TouchableOpacity
        style={{
          alignItems: "center",
          marginTop: 20,
          backgroundColor: "#FFFFFF",
          paddingVertical: 10,
          borderRadius: 10,
        }}
        onPress={() => setModalVisible(true)}
      >
        <Text>{"Logout"}</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={cancelLogout}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Logout</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to logout?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={cancelLogout}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={confirmLogout}
              >
                <Text style={styles.confirmButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default UserProfile;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
    paddingBottom: 5,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    justifyContent: "center",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  profileButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    width: "80%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    padding: 10,
    backgroundColor: "#E0E0E0",
    borderRadius: 8,
  },
  cancelButtonText: {
    color: "#000",
  },
  confirmButton: {
    padding: 10,
    backgroundColor: "#F6461A",
    borderRadius: 8,
  },
  confirmButtonText: {
    color: "#fff",
  },
});
