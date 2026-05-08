const setDefault = (key: any, value: any) => (key ? key : value)

const config = {
  appUrl: setDefault(
    `${process.env.NEXT_PUBLIC_SERVICES_APP_URL}`, "http://localhost:4000"
  ),
  apiUrl: setDefault(
    `${process.env.NEXT_PUBLIC_SERVICES_API_URL}`,"http://localhost:4000"
  ),
  secret: setDefault(process.env.NEXT_PUBLIC_REACT_SECRET_KEY, ""),
  authorization: setDefault(process.env.REACT_APP_AUTHORIZATION, ""),
}

export default config
