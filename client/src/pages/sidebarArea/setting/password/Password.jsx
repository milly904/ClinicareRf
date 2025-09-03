import { logout, updateUserPassword } from "@/api/auth";
import ErrorAlert from "@/components/errorAlert";
import { useAuth } from "@/store";
import { updatePasswordSchema } from "@/utils/dataSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";

export default function Password() {
  const [isVisible, setIsVisible] = useState(false);
  const [isNewVisible, setIsNewVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [error, setError] = useState(null);
  const queryClient = useQueryClient();
  const { accessToken, setAccessToken } = useAuth();

  const togglePassword = () => {
    setIsVisible((prev) => !prev);
  };
  const toggleNewPassword = () => {
    setIsNewVisible((prev) => !prev);
  };
  const toggleConfirmPassword = () => {
    setIsConfirmVisible((prev) => !prev);
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(updatePasswordSchema) });

  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: updateUserPassword(),
    onSuccess: async (response) => {
      if (response.status === 200) {
        toast.success(response?.data?.message);
        try {
          const res = await logout(accessToken);
          if (res.status === 200) {
            setAccessToken(null);
            queryClient.invalidateQueries({ queryKey: ["auth_user"] });
          }
        } catch (error) {
          console.error(error);
          queryClient.invalidateQueries({ queryKey: ["auth_user"] });
          setAccessToken(null);
          navigate("/account/signin");
        }
      }
    },
    onError: (error) => {
      console.error(error);
      setError(error?.response?.data?.message || "Error updating password");
    },
  });

  const onSubmit = async (userData) => {
    mutation.mutate({ userData, accessToken });
  };

  return (
    <div className="space-y-6">
      <h1 className="font-bold text-2xl border-b border-gray-300 pb-2">
        Update Password
      </h1>
      {error && <ErrorAlert error={error} />}
      <form
        className="md:flex flex-col justify-center items-center"
        onSubmit={handleSubmit(onSubmit)}
        id="/dashboard/settings/password"
      >
        <div>
          <fieldset className="fieldset relative">
            <legend className="fieldset-legend">Password</legend>
            <input
              type={isVisible ? "text" : "password"}
              className="input w-full md:w-[450px]"
              placeholder="Password"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute font-semibold cursor-pointer top-1 left-66 md:left-100 inset-0"
              onClick={togglePassword}
            >
              {isVisible ? "Hide" : "Show"}
            </button>
          </fieldset>
          {errors.password?.message && (
            <span className="text-xs text-red-500">
              {errors.password?.message}
            </span>
          )}
        </div>
        <div>
          <fieldset className="fieldset relative">
            <legend className="fieldset-legend">New Password</legend>
            <input
              type={isVisible ? "text" : "password"}
              className="input w-full md:w-[450px]"
              placeholder="New Password"
              {...register("newPassword")}
            />
            <button
              type="button"
              className="absolute font-semibold cursor-pointer top-1 left-66 md:left-100 inset-0"
              onClick={toggleNewPassword}
            >
              {isNewVisible ? "Hide" : "Show"}
            </button>
          </fieldset>
          {errors.password?.message && (
            <span className="text-xs text-red-500">
              {errors.password?.message}
            </span>
          )}
        </div>
        <div>
          <fieldset className="fieldset relative">
            <legend className="fieldset-legend">Confirm Password</legend>
            <input
              type={isVisible ? "text" : "password"}
              className="input w-full md:w-[450px]"
              placeholder="Confirm Password"
              {...register("confirmPassword")}
            />
            <button
              type="button"
              className="absolute font-semibold cursor-pointer top-1 left-66 md:left-100 inset-0"
              onClick={toggleConfirmPassword}
            >
              {isConfirmVisible ? "Hide" : "Show"}
            </button>
          </fieldset>
          {errors.password?.message && (
            <span className="text-xs text-red-500">
              {errors.password?.message}
            </span>
          )}
        </div>
        <p className="text-gray-700 mt-2 text-[15px]">
          Note: You will be logged out after updating your password.
        </p>
        <div className="flex md:hidden gap-10 pt-6">
          <button
            type="button"
            className="btn btn-outline w-[140px] border border-gray-300"
            onClick={() => navigate("/")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn bg-blue-500 text-white font-bold border border-gray-300 p-2 rounded-md cursor-pointer w-[140px]"
            disabled={isSubmitting || mutation.isPending}
          >
            {isSubmitting || mutation.isPending ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
