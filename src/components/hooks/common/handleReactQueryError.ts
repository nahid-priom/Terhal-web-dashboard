// import type { ToastProps } from '@/components/common/toast';
//
// type ToastFunction = (props: Omit<ToastProps, 'id'>) => void;
//
// /**
//  * handleReactQueryError:
//  * Handles displaying user-friendly error messages using a toast.
//  */
// export function handleReactQueryError(
//   error: unknown,
//   toastFn: ToastFunction,
//   fallbackMsg: string,
// ) {
//   const message
//       = (error as any)?.response?.data?.message
//       || (error as Error)?.message
//       || fallbackMsg;
//
//   toastFn({
//     variant: 'error', // Ensure this matches the `ToastProps` type definition
//     // description: message,
//   });
// }
