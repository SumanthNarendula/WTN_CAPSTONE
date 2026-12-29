function Footer({
  course = 'WTN Full-Stack Practice',
  exercise = 'Exercise 02 - Components & Props',
  year = new Date().getFullYear(),
}) {
  return (
    <footer className="site-footer">
      <p>
        {course} &bull; {exercise} &bull; &copy; {year}
      </p>
    </footer>
  );
}

export default Footer;
