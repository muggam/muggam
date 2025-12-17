import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useSelector, useDispatch } from "react-redux";
import useGetUserDetails from "../../../hooks/useGetUserDetails";

// import { updateUserProfile } from "../../../redux/actions/userActions"; // Uncomment if you have this action
import { useEditUserMutation } from "../../../api/manageUsers";
export default function EditProfile() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("user@example.com"); // Example email
  const [phone, setPhone] = useState("");
  const [accountId, setAccountId] = useState("");
  const userDetails = useSelector((state) => state.user.userDetails);
  const dispatch = useDispatch();
  const { getUserDetails } = useGetUserDetails();
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editUser] = useEditUserMutation();
  useEffect(() => {
    if (userDetails) {
      console.log(userDetails);
      setName(userDetails?.userName);
      setEmail(userDetails?.emailId);
      setPhone(userDetails.phoneNumber);
      setAccountId(userDetails.accountId);
    }
  }, [userDetails]);

  const validateForm = () => {
    let formErrors = {};
    let isValid = true;

    // Validate name
    if (!name.trim()) {
      formErrors.name = "Name is required";
      isValid = false;
    }

    // Validate phone (basic validation)
    if (!phone.trim()) {
      formErrors.phone = "Phone number is required";
      isValid = false;
    } else if (!/^\d{10,15}$/.test(phone.replace(/\D/g, ""))) {
      formErrors.phone = "Please enter a valid phone number";
      isValid = false;
    }

    setErrors(formErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare updated user data
      const updatedUserData = {
        id: userDetails?.userId,
        data: {
          accountId: userDetails?.accountId,
          userName: name,
          emailId: email,
          phoneNumber: phone,
        },
      };
      const response = await editUser(updatedUserData).unwrap();
      getUserDetails();
      Alert.alert("Success", "Your profile has been updated successfully!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      const errorMessage =
        error?.data?.detailMessage ||
        error?.data?.message ||
        "Something went wrong. Please try again.";
      Alert.alert("Update Failed", errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.formContainer}>
          <View style={styles.accountIdContainer}>
            <Text style={styles.label}>Account ID:</Text>
            <Text style={styles.accountIdText}>{accountId}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) {
                  setErrors({ ...errors, name: null });
                }
              }}
              placeholder="Enter your name"
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={email}
              editable={false}
              placeholder="Your email"
            />
            <Text style={styles.helperText}>Email cannot be changed</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, errors.phone && styles.inputError]}
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (errors.phone) {
                  setErrors({ ...errors, phone: null });
                }
              }}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
            />
            {errors.phone && (
              <Text style={styles.errorText}>{errors.phone}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[styles.saveButton, isSubmitting && styles.disabledButton]}
            onPress={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  backButton: {
    padding: 8,
  },
  placeholder: {
    width: 40, // To balance the header
  },
  formContainer: {
    flex: 1,
    padding: 16,
  },
  accountIdContainer: {
    marginBottom: 24,
    backgroundColor: "#f5f8ff",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e8ff",
  },
  accountIdText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    letterSpacing: 0.5,
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  disabledInput: {
    backgroundColor: "#f0f0f0",
    color: "#888",
  },
  helperText: {
    fontSize: 12,
    color: "#777",
    marginTop: 4,
    fontStyle: "italic",
  },
  saveButton: {
    backgroundColor: "#4a80f5",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  inputError: {
    borderColor: "#ff6b6b",
    borderWidth: 1,
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 12,
    marginTop: 4,
  },
  disabledButton: {
    backgroundColor: "#a0b4e0",
    opacity: 0.7,
  },
});
