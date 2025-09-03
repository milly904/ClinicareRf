import Modal from "@/components/Modal";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { validateUpdateUserRoleSchema } from "@/utils/dataSchema";
import { RiCloseLine } from "@remixicon/react";
import ErrorAlert from "@/components/ErrorAlert";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateUserProfile } from "@/api/auth";
import { useAuth } from "@/store";

export default function EditUser({item}) {
  const [isOpen, setIsOpen] = useState(false);

  const [error, setError] = useState(null);
  const [success, ShowSuccess] = useState(false);
  const [msg, setMsg] = useState("");
  const [showDoctor, setShowDoctor] = useState(false);
  const { accessToken } = useAuth();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(validateUpdateUserRoleSchema),
  });

  const mutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (response) => {
      if (response.success) {
        setMsg(response?.message);
        ShowSuccess(true);
      }
    },
    onError: (error) => {
      console.error(error);
      setError(error?.response?.data?.message || "Error updating user role");
    },
  });

  useEffect(() => {
    if (item) {
      setValue("role", item?.role);
    }
  }, [item, setValue]);

  const fieldWatch = watch("role");
    useEffect(() => {
      if (fieldWatch === "doctor") {
        setShowDoctor(true);
      } else {
        setShowDoctor(false);
      }
    }, [fieldWatch]);

  const toggleDrawer = () => {
    setIsOpen(!isOpen);
  };

  const roles = ["admin", "staff", "doctor", "nurse", "patient"];

  const onSubmit = async (role) => {
    mutation.mutate({ userId: item._id, role, accessToken });
  };
  const handleClose = async () => {
    await queryClient.invalidateQueries({ queryKey: ["getAllUsers"] });
    setIsOpen(false);
    ShowSuccess(false);
  };

  return (
    <>
      <button
        className="btn btn-outline border border-gray-300    mt-5 "
        onClick={() => setIsOpen(true)}
      >
        Edit
      </button>

      <Modal
        id="updateUserModal"
        isOpen={isOpen}
        classname="bg-white p-4 rounded-xl shadow w-[90%] md:max-w-[600px]   max-w-[400px] mx-auto"
      >
        {error && <ErrorAlert error={error} />}
        <h1 className="text-2xl font-bold  text-start mb-4 ">
          Update user Role{" "}
        </h1>
        {success ? (
          <>
            <div className="p-4 text-center">
              <img
                src="/Success.svg"
                alt="success"
                className="w-full h-[200px]"
              />
              <h1 className="text-2xl font-bold">Congratulations!</h1>
              <p className="text-gray-600">{msg}</p>
              <button
                className="btn my-4 bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
                size="lg"
                onClick={handleClose}
              >
                Continue to Users
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col  gap-2 w-full">
              <form
                className="space-y-6"
                onSubmit={handleSubmit(onSubmit)}
                // id="/dashboard/settings/account"
              >
                <div className="grid grid-cols-12 gap-4  w-full ">
                  <div className=" col-span-12  ">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      defaultValue={""}
                      className="select capitalize w-full "
                      name="role"
                      {...register("role")}
                      // disabled={isSubmitting}
                      id=" role"
                    >
                      <option value="">Select Role</option>
                      {roles
                      ?.filter((role) => role !== "patient")
                      ?.map((option, index) => (
                        <option key={index} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.role?.message && (
                      <span className="text-xs text-red-500">
                        {errors?.role?.message}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  className="btn btn-sm btn-circle btn-ghost absolute right-2 top-4 "
                  type="button"
                  onClick={toggleDrawer}
                >
                  <RiCloseLine size={24} />
                </button>

                <div className="mt-4 mb-2 flex justify-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline w-[120px] border-[0.2px] border-gray-500    "
                    onClick={() => setIsOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn bg-blue-500 hover:bg-blue-600 text-white w-[120px]   "
                    disabled={mutation.isPending}
                    // onClick=
                  >
                    {mutation.isPending ? "Updating..." : " Yes, Update"}{" "}
                  </button>
                </div>
                {showDoctor ? (
                <>
                  {/* specialization */}
                  <div className="col-span-6 w-full">
                    <legend className="fieldset-legend text-zinc-800 font-bold p-2">
                      Specialization
                    </legend>
                    <select
                      className="select w-full md:max-w-[250px]"
                      {...register("specialization")}
                    >
                      <option value="">Select Specialization</option>
                      {specialization?.map((specialization, index) => (
                        <option key={index} value={specialization}>
                          {specialization}
                        </option>
                      ))}
                    </select>
                    {errors.specialization?.message && (
                      <span className="text-xs text-red-500">
                        {errors.specialization?.message}
                      </span>
                    )}
                  </div>
                  {/* availability */}
                  <div className="col-span-6 w-full">
                    <legend className="fieldset-legend text-zinc-800 font-bold p-2">
                      Availability
                    </legend>
                    <select
                      className="select w-full md:max-w-[250px]"
                      {...register("availability")}
                    >
                      <option value="">Select Availability</option>
                      {availability?.map((availability, index) => (
                        <option key={index} value={availability}>
                          {availability}
                        </option>
                      ))}
                    </select>
                    {errors.availability?.message && (
                      <span className="text-xs text-red-500">
                        {errors.availability?.message}
                      </span>
                    )}
                  </div>
                </>
              ) : null}
              </form>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}