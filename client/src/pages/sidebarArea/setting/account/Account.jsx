import UploadImage from "@/features/settings/UploadImage";
import { useAuth } from "@/store";
import { formatDate } from "@/utils/constants";
import { validateUserSchema } from "@/utils/dataSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { updateUserProfile } from "@/api/auth";
import { toast } from "sonner";
import ErrorAlert from "@/components/errorAlert";
import DeleteAccount from "@/features/DeleteAccount";

export default function Account() {
  const [error, setError] = useState(null);
  const { user, accessToken } = useAuth(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(validateUserSchema) });

  useEffect(() => {
    if (user) {
      setValue("fullname", user.fullname);
      setValue("email", user.email);
      setValue("phone", user.phone || "");
      setValue("dateOfBirth", formatDate(user.dateOfBirth || "", "input"));
    }
  }, [user, setValue]);

  const mutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: async (response) => {
      if (response.status === 200) {
        toast.success(response?.data?.message);
        queryClient.invalidateQueries({ queryKey: ["auth_user"] });
      }
    },
    onError: (error) => {
     import.meta.env.DEV && console.log(error);
      setError(error?.response?.data?.message || "Error updating your profile");
    },
  });

  const onSubmit = async (userData) => {
    mutation.mutate({ userData, accessToken });
  };

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  // const { user, accessToken } = useAuth()

  //redirect to account settings page
  useEffect(() => {
    location.pathname === "dashboard/settings" &&
      navigate("dashboard/settings/account");
  }, [location.pathname, navigate]);

  // const onSubmit = async () => {};

  return (
    <div className="space-y-6">
      <h1 className="font-bold text-2xl border-b border-gray-300 pb-2">
        Account
      </h1>
      <UploadImage />
      <form onSubmit={handleSubmit(onSubmit)} id="/dashboard/settings/account">
        <div className="grid grid-cols-12 border-b pb-6 border-gray-300  gap-4">
          {error && <ErrorAlert error={error} />}
          <div className="col-span-12 md:col-span-6">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Full name</legend>
              <input
                type="text"
                className="input w-full md:w-115"
                placeholder="Full name"
                {...register("fullname")}
              />
            </fieldset>
            {errors.fullname?.message && (
              <span className="text-xs text-red-500">
                {errors.fullname?.message}
              </span>
            )}
          </div>
          <div className="col-span-12 md:col-span-6">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Email</legend>
              <input
                type="email"
                className="input w-full"
                placeholder="Email"
                {...register("email")}
              />
            </fieldset>
            {errors.email?.message && (
              <span className="text-xs text-red-500">
                {errors.email?.message}
              </span>
            )}
          </div>
          <div className="col-span-12 md:col-span-6">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Phone</legend>
              <input
                type="tel"
                className="input w-full md:w-115"
                placeholder="phone"
                {...register("phone")}
              />
            </fieldset>
            {errors.phone?.message && (
              <span className="text-xs text-red-500">
                {errors.phone?.message}
              </span>
            )}
          </div>
          <div className="col-span-12 md:col-span-6">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Date of birth</legend>
              <input
                type="date"
                className="input w-full"
                placeholder="dd/mm/yyyy"
                {...register("dateOfBirth")}
              />
            </fieldset>
            {errors.dateOfBirth?.message && (
              <span className="text-xs text-red-500">
                {errors.dateOfBirth?.message}
              </span>
            )}
          </div>
          <div className="flex md:hidden gap-10 pt-4">
            <button
              type="button"
              className="btn btn-outline w-[140px] border border-gray-300"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn bg-blue-500 text-white font-bold border border-gray-300 p-2 rounded-md cursor-pointer w-[140px]"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </form>
      <div className="block md:flex justify-between pt-2 items-center">
        <div className="">
          <h1 className="font-bold text-xl">Delete account</h1>
          <p className="pb-4 md:pb-0 md:w-115 text-[13px] md:text-[16px]">
            When you delete your account, you loose access to medical history
            and appointments. We permanently delete your account and alll
            associated data.
          </p>
        </div>
        <DeleteAccount />
      </div>
    </div>
  );
}
