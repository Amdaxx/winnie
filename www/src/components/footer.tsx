export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <div className="px-4 pb-8">
      <footer className="border-t border-neutral-300 mt-4 pt-4 mx-auto max-w-prose text-xs sm:text-sm leading-5 text-neutral-600">
        © {year} Winnie Corporation. Winnie is provided “as is”, without
        warranty of any kind, express or implied. In no event shall Winnie
        Corporation be liable for any claim, damages or other liability, whether
        in an action of contract, tort or otherwise, arising from, out of or in
        connection with Winnie or the use or other dealings in Winnie.
      </footer>
    </div>
  );
}
