import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Switch, // Add this import
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { Feather } from "@expo/vector-icons"; // Add this import
import useHandleUsers from "./hooks/useHandleUsers";
import SelectDropdown from "react-native-select-dropdown";
import AppIcon from "../../../assets/images/AppIcon";
import moment from "moment";
import { styles } from "./style";

const EmptyState = ({ hasActiveFilters }) => (
  <View style={styles.emptyContainer}>
    <Icon name="account-off-outline" size={60} color="#DDE1E6" />
    <Text style={styles.emptyTitle}>
      {hasActiveFilters ? "No Users Found" : "No Users Yet"}
    </Text>
    <Text style={styles.emptyText}>
      {hasActiveFilters
        ? "Try adjusting your filters or search terms"
        : "Start by adding your first user"}
    </Text>
  </View>
);

const LoadingState = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#F6461A" />
    <Text style={styles.loadingText}>Loading users...</Text>
  </View>
);

export default function Tab() {
  const [modalVisible, setModalVisible] = useState(false);
  const [userName, setUserName] = useState("");
  const [emailId, setEmailId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("User");
  const [userStatus, setUserStatus] = useState("Active");
  const [formError, setFormError] = useState({
    userName: "",
    emailId: "",
    phoneNumber: "",
    password: "",
    userType: "",
  });

  const [editingUserId, setEditingUserId] = useState(null);
  const {
    users,
    setUsers,
    addUser,
    isAbleToAddUser,
    filters,
    tempFilters,
    updateFilter,
    clearFilter,
    clearAllFilters,
    applyFilters,
    searchText,
    setSearchText,
    isLoading,
    isAddLoading,
    hasMoreData,
    isLoadingMore,
    loadMoreUsers,
    editUser,
  } = useHandleUsers();
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);

  const statusOptions = ["ACTIVE", "INACTIVE"];
  const roleOptions = ["USER", "ADMIN"];

  const [refreshing, setRefreshing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await getUserList();
    } finally {
      setRefreshing(false);
    }
  };

  const openModal = (user = null) => {
    if (user) {
      console.log(user);
      setUserName(user.userName);
      setEmailId(user.emailId);
      setPhoneNumber(user.phoneNumber);
      setPassword("");
      setUserType(user?.role);
      setEditingUserId(user.userId);
      setUserStatus(user.status);
    } else {
      setUserName("");
      setEmailId("");
      setPhoneNumber("");
      setPassword("");
      setUserType("USER");
      setEditingUserId(null);
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setUserName("");
    setEmailId("");
    setPhoneNumber("");
    setPassword("");
    setUserType("USER");
    setEditingUserId(null);
    setModalVisible(false);
    setFormError({
      userName: "",
      emailId: "",
      phoneNumber: "",
      password: "",
      userType: "",
    });
  };

  const renderUserCard = ({ item }) => (
    <TouchableOpacity style={styles.userCard}>
      <View style={styles.userCardContent}>
        <View style={styles.userCardHeader}>
          <View style={styles.headerRow}>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.userDate}>
              {moment(item.createdDate).fromNow()}
            </Text>
          </View>
          <View style={styles.secondRow}>
            <Text style={styles.userRole}>{item.role}</Text>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => openModal(item)}
            >
              <Feather name="edit-2" size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const validateInputs = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;

    if (!userName) errors.userName = "User name is required";
    if (!emailId) errors.emailId = "Email is required";
    else if (!emailRegex.test(emailId)) errors.emailId = "Invalid email format";

    if (!phoneNumber) errors.phoneNumber = "Phone number is required";
    else if (!phoneRegex.test(phoneNumber))
      errors.phoneNumber = "Phone number must be 10 digits";

    if (!editingUserId && !password) errors.password = "Password is required";

    if (!userType) errors.userType = "User type is required";

    setFormError(errors);
    return Object.keys(errors).length === 0;
  };

  const saveUser = () => {
    if (!validateInputs()) return;

    if (editingUserId) {
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === editingUserId
            ? { ...user, userName, emailId, phoneNumber, userType }
            : user
        )
      );
      editUser({
        id: editingUserId,
        data: {
          userName,
          emailId,
          phoneNumber,
          userType,
          status: userStatus,
          role: userType,
        },
      });
    } else {
      addUser({ userName, emailId, phoneNumber, password });
    }

    closeModal();
  };

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputWrapper}>
        <Icon name="magnify" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by phone number"
          value={searchText}
          onChangeText={setSearchText}
          keyboardType="phone-pad"
          maxLength={10}
        />
        {searchText ? (
          <TouchableOpacity
            onPress={() => setSearchText("")}
            style={styles.clearButton}
          >
            <Icon name="close" size={20} color="#666" />
          </TouchableOpacity>
        ) : null}
      </View>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setFilterModalVisible(true)}
      >
        <Icon name="filter" size={20} color="#F6461A" />
      </TouchableOpacity>
    </View>
  );

  const handleApplyFilters = async () => {
    await applyFilters();
    setFilterModalVisible(false);
  };

  const getChipColor = (key) => {
    const colors = {
      userName: { bg: "#E8F5E9", text: "#2E7D32", border: "#81C784" },
      emailId: { bg: "#E3F2FD", text: "#1565C0", border: "#90CAF9" },
      status: { bg: "#EDE7F6", text: "#4527A0", border: "#B39DDB" },
      role: { bg: "#FCE4EC", text: "#C2185B", border: "#F48FB1" },
    };
    return colors[key] || { bg: "#F5F5F5", text: "#616161", border: "#E0E0E0" };
  };

  const renderFilterChips = () => {
    return Object.entries(filters).map(([key, value]) => {
      if (!value) return null;
      const chipColor = getChipColor(key);

      return (
        <TouchableOpacity
          key={key}
          style={[
            styles.chipContainer,
            {
              backgroundColor: chipColor.bg,
              borderColor: chipColor.border,
            },
          ]}
          onPress={() => clearFilter(key)}
        >
          <Text
            style={[styles.chipText, { color: chipColor.text }]}
            numberOfLines={1}
          >
            {key}: {value}
          </Text>
          <Icon
            name="close"
            size={14}
            color={chipColor.text}
            style={{ marginLeft: 4 }}
          />
        </TouchableOpacity>
      );
    });
  };

  const handleClearAll = () => {
    setSelectedStatus(null);
    setSelectedRole(null);
    clearAllFilters();
  };

  const renderRoleFilter = () => (
    <View style={styles.radioGroupContainer}>
      {roleOptions.map((role) => (
        <TouchableOpacity
          key={role}
          style={styles.roleRadioOption}
          onPress={() => {
            setSelectedRole(role);
            updateFilter("role", role);
          }}
        >
          <View
            style={[
              styles.radioCircle,
              tempFilters.role === role && styles.radioSelected,
            ]}
          />
          <Text style={styles.radioText}>{role}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar translucent />
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#FFF" }}>
        <View style={styles.header}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <AppIcon />
            <Text style={styles.appTitle}>Users </Text>
          </View>
        </View>

        {renderSearchBar()}

        {isLoading ? (
          <LoadingState />
        ) : (
          <>
            {Object.values(filters).some((value) => value) && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.chipScrollView}
                contentContainerStyle={styles.chipScrollContent}
              >
                {renderFilterChips()}
              </ScrollView>
            )}

            {users.length === 0 ? (
              <EmptyState
                hasActiveFilters={
                  Object.values(filters).some((v) => v) || searchText
                }
              />
            ) : (
              <FlatList
                data={users}
                renderItem={renderUserCard}
                keyExtractor={(item) => item?.userId?.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                  styles.flatListContent,
                  users.length === 0 && styles.emptyListContent,
                ]}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={["#F6461A"]}
                    tintColor="#F6461A"
                  />
                }
                onEndReached={loadMoreUsers}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                  isLoadingMore && (
                    <View style={styles.loadingMoreContainer}>
                      <ActivityIndicator size="small" color="#F6461A" />
                    </View>
                  )
                }
              />
            )}
          </>
        )}

        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={closeModal}
        >
          <TouchableWithoutFeedback onPress={closeModal}>
            <View style={styles.modalContainer}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>
                    {editingUserId ? "Edit User" : "Add New User"}
                  </Text>

                  <View style={styles.formContainer}>
                    <View style={styles.formInputContainer}>
                      <Text style={styles.label}>Username</Text>
                      <TextInput
                        style={[
                          styles.input,
                          formError.userName && styles.errorInput,
                        ]}
                        placeholder="Enter username"
                        value={userName}
                        onChangeText={setUserName}
                      />
                      {formError.userName && (
                        <Text style={styles.error}>{formError.userName}</Text>
                      )}
                    </View>

                    <View style={styles.formInputContainer}>
                      <Text style={styles.label}>Email</Text>
                      <TextInput
                        style={[
                          styles.input,
                          formError.emailId && styles.errorInput,
                        ]}
                        placeholder="Enter email"
                        value={emailId}
                        onChangeText={setEmailId}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                      {formError.emailId && (
                        <Text style={styles.error}>{formError.emailId}</Text>
                      )}
                    </View>

                    <View style={styles.formInputContainer}>
                      <Text style={styles.label}>Phone Number</Text>
                      <TextInput
                        style={[
                          styles.input,
                          formError.phoneNumber && styles.errorInput,
                        ]}
                        placeholder="Enter phone number"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        keyboardType="phone-pad"
                        maxLength={10}
                      />
                      {formError.phoneNumber && (
                        <Text style={styles.error}>
                          {formError.phoneNumber}
                        </Text>
                      )}
                    </View>

                    <View style={styles.formInputContainer}>
                      <Text style={styles.label}>Password</Text>
                      <View style={styles.passwordContainer}>
                        <TextInput
                          style={[
                            styles.passwordInput,
                            formError.password && styles.errorInput,
                          ]}
                          placeholder="Enter password"
                          secureTextEntry={!showPassword}
                          value={password}
                          onChangeText={setPassword}
                        />
                        <TouchableOpacity
                          style={styles.eyeIcon}
                          onPress={() => setShowPassword(!showPassword)}
                        >
                          <Feather
                            name={showPassword ? "eye" : "eye-off"}
                            size={20}
                            color="#666"
                          />
                        </TouchableOpacity>
                      </View>
                      {formError.password && (
                        <Text style={styles.error}>{formError.password}</Text>
                      )}
                    </View>

                    <View style={styles.formInputContainer}>
                      <View style={styles.switchContainer}>
                        <Text style={styles.switchLabel}>is Admin ?</Text>
                        <Switch
                          trackColor={{ false: "#E0E0E0", true: "#F6461A" }}
                          thumbColor={userType === "ADMIN" ? "#fff" : "#fff"}
                          ios_backgroundColor="#E0E0E0"
                          onValueChange={(value) =>
                            setUserType(value ? "ADMIN" : "USER")
                          }
                          value={userType === "ADMIN"}
                        />
                      </View>
                      {formError.userType && (
                        <Text style={styles.error}>{formError.userType}</Text>
                      )}
                    </View>
                    {editingUserId && (
                      <View style={styles.formInputContainer}>
                        <View style={styles.switchContainer}>
                          <Text style={styles.switchLabel}>is Active ?</Text>
                          <Switch
                            trackColor={{ false: "#E0E0E0", true: "#F6461A" }}
                            thumbColor={
                              userStatus === "ACTIVE" ? "#fff" : "#fff"
                            }
                            ios_backgroundColor="#E0E0E0"
                            onValueChange={(value) =>
                              setUserStatus(value ? "ACTIVE" : "INACTIVE")
                            }
                            value={userStatus === "ACTIVE"}
                          />
                        </View>
                        {formError.userStatus && (
                          <Text style={styles.error}>
                            {formError.userStatus}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={closeModal}
                      disabled={isAddLoading}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.addButtonModal}
                      onPress={saveUser}
                      disabled={isAddLoading}
                    >
                      {isAddLoading ? (
                        <ActivityIndicator size="small" color="#FFF" />
                      ) : (
                        <Text style={styles.addButtonText}>
                          {editingUserId ? "Update" : "Add"}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
        <Modal
          visible={filterModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Filter Users</Text>
                {Object.values(filters).some((v) => v) && (
                  <TouchableOpacity onPress={handleClearAll}>
                    <Text style={styles.clearAllText}>Clear All</Text>
                  </TouchableOpacity>
                )}
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalFilterSection}>
                  <Text style={styles.filterLabel}>Username</Text>
                  <TextInput
                    style={styles.filterInput}
                    value={tempFilters.userName}
                    onChangeText={(value) => updateFilter("userName", value)}
                    placeholder="Search by username"
                  />
                </View>

                <View style={styles.modalFilterSection}>
                  <Text style={styles.filterLabel}>Email</Text>
                  <TextInput
                    style={styles.filterInput}
                    value={tempFilters.emailId}
                    onChangeText={(value) => updateFilter("emailId", value)}
                    placeholder="Search by email"
                    keyboardType="email-address"
                  />
                </View>

                <View style={styles.modalFilterSection}>
                  <Text style={styles.filterLabel}>Status</Text>

                  <SelectDropdown
                    data={statusOptions}
                    onSelect={(value) => {
                      setSelectedStatus(value);
                      updateFilter("status", value);
                    }}
                    defaultValue={selectedStatus}
                    defaultButtonText="Select Status"
                    renderButton={(selectedItem, isOpened) => (
                      <View style={styles.dropdownButtonStyle}>
                        <Text style={styles.dropdownButtonTxtStyle}>
                          {selectedStatus || "Select Status"}
                        </Text>
                        <Icon
                          name={isOpened ? "chevron-up" : "chevron-down"}
                          style={styles.dropdownButtonArrowStyle}
                        />
                      </View>
                    )}
                    renderItem={(item, index, isSelected) => (
                      <View
                        style={{
                          ...styles.dropdownItemStyle,
                          ...(isSelected && { backgroundColor: "#D2D9DF" }),
                        }}
                      >
                        <Text
                          numberOfLines={2}
                          style={styles.dropdownItemTxtStyle}
                        >
                          {item}
                        </Text>
                      </View>
                    )}
                    showsVerticalScrollIndicator={false}
                    dropdownStyle={styles.dropdownMenuStyle}
                  />
                </View>

                <View style={styles.modalFilterSection}>
                  <Text style={styles.filterLabel}>Role</Text>
                  {renderRoleFilter()}
                </View>
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setFilterModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.addButtonModal}
                  onPress={handleApplyFilters}
                >
                  <Text style={styles.addButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
      <TouchableOpacity
        style={[
          styles.floatingButton,
          {
            backgroundColor: isAbleToAddUser ? "#F6461A" : "#ccc",
            opacity: isAbleToAddUser ? 1 : 0.5,
          },
        ]}
        onPress={() => openModal()}
        disabled={!isAbleToAddUser}
      >
        <View style={styles.floatingButtonContent}>
          <Icon
            name="plus"
            size={30}
            color={isAbleToAddUser ? "#FFF" : "#000"}
          />
          <Text
            style={[
              styles.floatingButtonText,
              {
                color: isAbleToAddUser ? "#FFF" : "#000",
              },
            ]}
          >
            Add User
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}
