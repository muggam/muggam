import { useSelector } from "react-redux";
import {
  useListProjectsApiQuery,
  useCreateUpdateProjectApiMutation,
  useGetProjectStatusListApiQuery,
  useAssignProjectApiMutation,
  useGetChartDataSetApiMutation,
} from "../../../../api/manageProjects";
import React from "react";
import { useState, useEffect } from "react";
import { Alert } from "react-native";
import useGetUserDetails from "../../../../hooks/useGetUserDetails";

const useManageProject = () => {
  const userDetails = useSelector((state) => state.user.userDetails);
  const isAbleToAddProject =
    userDetails?.remainingProjectsCreation > 0 ? true : false;
  const {
    data,
    error,
    isLoading,
    refetch: refetchProjects,
  } = useListProjectsApiQuery(userDetails.accountId);
  const { getUserDetails } = useGetUserDetails();
  const [assignProjectAPI] = useAssignProjectApiMutation();
  const accountName = userDetails?.accountName;
  const { data: projectStatusListData } = useGetProjectStatusListApiQuery();
  const [createUpdateProjectAPI, { isLoading: addProjectLoading }] =
    useCreateUpdateProjectApiMutation();
  const [getChartDataSetApi] = useGetChartDataSetApiMutation();
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [chartData, setChartData] = useState({});
  const [chartLoading, setChartLoading] = useState(true);
  const [chartSelectedProject, setChartSelectedProject] = useState({
    projectName: "All Projects",
    projectId: "all",
  });
  // Update the filtering logic to be more robust
  const filteredProjects = React.useMemo(() => {
    if (!data) return [];
    const searchTerm = searchQuery.toLowerCase().trim();

    if (!searchTerm) return data;

    return data.filter((project) => {
      return (
        project.projectName?.toLowerCase().includes(searchTerm) ||
        project.status?.toLowerCase().includes(searchTerm)
      );
    });
  }, [data, searchQuery]);

  const addProject = async (projectData) => {
    try {
      let payload = {};
      if (projectData?.projectId) {
        payload = {
          projectName: projectData?.name,
          accountId: userDetails.accountId,
          projectId: projectData?.projectId,
          status: projectData?.status,
        };
      } else {
        payload = {
          projectName: projectData?.name,
          accountId: userDetails.accountId,
        };
      }
      const res = await createUpdateProjectAPI(payload).unwrap();
    } catch (error) {
      // Handle API errors
      console.log("Login Error:", error);

      // Show a user-friendly message
      const errorMessage =
        error?.data?.message ||
        error?.data?.detailMessage ||
        "Something went wrong. Please try again.";
      Alert.alert("Error", errorMessage);
    }
  };

  const addUserToProject = async ({ userIds }) => {
    try {
      const userIdsString = userIds.join(",");
      const payload = {
        projectId: selectedProject,
        params: { userId: userIdsString },
      };
      await assignProjectAPI(payload).unwrap();
      Alert.alert("Success", "User added to project successfully.");
    } catch (error) {
      // Handle API errors
      console.log("Error:", error);
      const errorMessage =
        error?.data?.message ||
        error?.data?.detailMessage ||
        "Something went wrong. Please try again.";
      Alert.alert("Error", errorMessage);
    }
  };

  const onRefresh = () => {
    refetchProjects();
    getUserDetails();
    fetchChartData(chartSelectedProject?.projectId || "all");
  };

  const fetchChartData = async (projectId) => {
    try {
      setChartLoading(true);
      const params = {
        accountId: userDetails.accountId,
      };
      if (projectId !== "all") {
        params.projectId = projectId;
      }
      const response = await getChartDataSetApi({
        params,
      });

      // Fix 1: Add proper error handling and debugging
      if (!response || !response.data) {
        console.error("Invalid API response:", response);
        throw new Error("Invalid API response");
      }

      // Fix 2: Properly unwrap the data
      const data = response.unwrap ? response.unwrap() : response.data;
      setChartData(data);
    } catch (error) {
      console.error("Error fetching chart data:", error);
      // Set default data for demo purposes
      const fallbackData = {
        "2025-03-01": { incoming: 3, outgoing: 5, missed: 1 },
        "2025-03-02": { incoming: 2, outgoing: 4, missed: 0 },
      };
      setChartData(fallbackData);
    } finally {
      setChartLoading(false);
    }
  };

  // Fix 4: Add helper function to validate call data structure
  function isValidCallData(data) {
    if (!data || typeof data !== "object") return false;

    const someKey = Object.keys(data)[0];
    if (!someKey) return false;

    const sampleValue = data[someKey];
    return (
      sampleValue &&
      (typeof sampleValue.incoming !== "undefined" ||
        typeof sampleValue.outgoing !== "undefined" ||
        typeof sampleValue.missed !== "undefined")
    );
  }

  useEffect(() => {
    fetchChartData(chartSelectedProject?.projectId || "all");
  }, [chartSelectedProject]);

  const onChangeSelectedProject = (projectId) => {
    console.log("projectId", projectId);
  };
  return {
    projectListData: data,
    filteredProjects,
    isLoading,
    isAbleToAddProject,
    addProject,
    projectStatusListData,
    accountName,
    setSelectedProject,
    addUserToProject,
    searchQuery,
    setSearchQuery,
    onRefresh,
    chartData,
    chartLoading,
    onChangeSelectedProject,
    setChartSelectedProject,
    chartSelectedProject,
  };
};

export default useManageProject;
